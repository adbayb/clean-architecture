import { UseCaseInteractor } from "../../../../shared/use-cases";
import type { UseCaseInputData, UseCaseOutputData } from "../../../../shared/use-cases";
import { BookmarkEntity } from "../../bookmark/entities/bookmark-entity";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities/bookmark-entity";

/**
 * A bookmark toggle is one capability with two intents sharing the same lookup: `check` reports
 * whether the product is bookmarked, `toggle` flips it.
 */
export type ToggleBookmarkInputData = UseCaseInputData<{
	id: string;
	title: string;
	intent: "check" | "toggle";
}>;

export type ToggleBookmarkOutputData = UseCaseOutputData<{
	id: string;
	title: string;
	hasChanged: boolean;
	isBookmarked: boolean;
}>;

type WatchedBookmark = Pick<ToggleBookmarkInputData, "id" | "title">;

export class ToggleBookmarkInteractor extends UseCaseInteractor<
	ToggleBookmarkInputData,
	ToggleBookmarkOutputData,
	{ bookmarkEntityGateway: BookmarkEntityGatewayBoundary }
> {
	/* Checks can resolve out of order: only the latest one may present. */
	private latestCheck = 0;

	/* Toggles run one after the other: each must read the state left by the previous one. */
	private pendingToggle: Promise<void> = Promise.resolve();

	private unsubscribe: (() => void) | undefined;

	/* The bookmark to keep in sync: a run started for another one, or before `dispose`, is stale. */
	private watched: undefined | WatchedBookmark;

	public override dispose() {
		this.unsubscribe?.();
		this.unsubscribe = undefined;
		this.watched = undefined;
	}

	/*
	 * Runs the intent, then checks the bookmark again after every change made elsewhere (for
	 * example from the list) until `dispose`, so the presented state stays in sync.
	 */
	public async execute({ id, title, intent }: ToggleBookmarkInputData) {
		if (this.watched?.id !== id || this.watched.title !== title) {
			this.watched = { id, title };
		}

		this.unsubscribe ??= this.dependencies.bookmarkEntityGateway.subscribe(() => {
			if (this.watched) {
				void this.check(this.watched);
			}
		});

		if (intent === "check") {
			await this.check(this.watched);

			return;
		}

		this.pendingToggle = this.toggleAfter(this.pendingToggle, this.watched);
		await this.pendingToggle;
	}

	private async check(bookmark: WatchedBookmark) {
		this.latestCheck += 1;

		const check = this.latestCheck;
		const output = await this.read(bookmark);

		if (check === this.latestCheck) {
			this.present(bookmark, output);
		}
	}

	/*
	 * Presents a change with the state read after it, since the bookmark can change again elsewhere
	 * before the gateway answers.
	 */
	private async confirm(bookmark: WatchedBookmark, changed: ToggleBookmarkOutputData) {
		this.latestCheck += 1;

		const check = this.latestCheck;
		const current = await this.read(bookmark);

		if (check !== this.latestCheck) {
			return;
		}

		this.present(
			bookmark,
			current.type === "failure"
				? changed
				: { payload: { ...current.payload, hasChanged: true }, type: "success" },
		);
	}

	private async create(bookmark: WatchedBookmark): Promise<ToggleBookmarkOutputData> {
		const entity = BookmarkEntity.create(bookmark);

		if (entity.type === "failure") {
			return entity;
		}

		const created = await this.dependencies.bookmarkEntityGateway.create(entity.payload);

		return created.type === "failure"
			? created
			: { payload: { ...bookmark, hasChanged: true, isBookmarked: true }, type: "success" };
	}

	private present(bookmark: WatchedBookmark, output: ToggleBookmarkOutputData) {
		if (bookmark === this.watched) {
			this.presenter.display(output);
		}
	}

	private async read(bookmark: WatchedBookmark): Promise<ToggleBookmarkOutputData> {
		const results = await this.dependencies.bookmarkEntityGateway.getMany();

		const isBookmarked = results.some((result) => {
			return result.type === "success" && result.payload.id.value === bookmark.id;
		});

		const failed = results.find((result) => {
			return result.type === "failure";
		});

		// The unreadable item may be this bookmark: it must not be mistaken for "not bookmarked".
		if (!isBookmarked && failed?.type === "failure") {
			return failed;
		}

		return { payload: { ...bookmark, hasChanged: false, isBookmarked }, type: "success" };
	}

	private async remove(bookmark: WatchedBookmark): Promise<ToggleBookmarkOutputData> {
		const removed = await this.dependencies.bookmarkEntityGateway.remove(bookmark.id);

		return removed.type === "failure"
			? removed
			: { payload: { ...bookmark, hasChanged: true, isBookmarked: false }, type: "success" };
	}

	private async toggle(bookmark: WatchedBookmark) {
		const current = await this.read(bookmark);

		if (current.type === "failure") {
			this.present(bookmark, current);

			return;
		}

		const changed = await (current.payload.isBookmarked
			? this.remove(bookmark)
			: this.create(bookmark));

		if (changed.type === "failure") {
			this.present(bookmark, changed);

			return;
		}

		await this.confirm(bookmark, changed);
	}

	private async toggleAfter(previous: Promise<void>, bookmark: WatchedBookmark) {
		// Runs even if the previous toggle was rejected.
		await Promise.allSettled([previous]);
		await this.toggle(bookmark);
	}
}
