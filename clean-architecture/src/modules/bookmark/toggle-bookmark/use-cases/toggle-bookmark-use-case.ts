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

		const bookmark = this.watched;

		await (intent === "check"
			? this.check(bookmark)
			: this.dependencies.bookmarkEntityGateway.runExclusive(id, async () => {
					await this.toggle(bookmark);
				}));
	}

	private async check(bookmark: WatchedBookmark) {
		this.latestCheck += 1;

		const check = this.latestCheck;
		const output = await this.read(bookmark);

		if (check === this.latestCheck) {
			this.present(bookmark, output);
		}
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
		const result = await this.dependencies.bookmarkEntityGateway.get(bookmark.id);

		if (result.type === "failure") {
			return result;
		}

		return {
			payload: { ...bookmark, hasChanged: false, isBookmarked: result.payload !== undefined },
			type: "success",
		};
	}

	private async remove(bookmark: WatchedBookmark): Promise<ToggleBookmarkOutputData> {
		const removed = await this.dependencies.bookmarkEntityGateway.remove(bookmark.id);

		return removed.type === "failure"
			? removed
			: { payload: { ...bookmark, hasChanged: true, isBookmarked: false }, type: "success" };
	}

	private async toggle(bookmark: WatchedBookmark) {
		this.latestCheck += 1;

		const current = await this.read(bookmark);

		if (current.type === "failure") {
			this.present(bookmark, current);

			return;
		}

		const output = await (current.payload.isBookmarked
			? this.remove(bookmark)
			: this.create(bookmark));

		const check = ++this.latestCheck;
		const latest = await this.read(bookmark);

		if (check !== this.latestCheck) {
			return;
		}

		if (latest.type === "success") {
			this.present(bookmark, {
				payload: { ...latest.payload, hasChanged: output.type === "success" },
				type: "success",
			});
		} else if (output.type === "failure") {
			this.present(bookmark, current);
		}

		if (output.type === "failure" || latest.type === "failure") {
			this.present(bookmark, output.type === "failure" ? output : latest);
		}
	}
}
