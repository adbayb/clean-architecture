import { UseCaseInteractor } from "../../../../shared/use-cases";
import type { UseCaseInputData, UseCaseOutputData } from "../../../../shared/use-cases";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities/bookmark-entity";

export type ViewBookmarksInputData = UseCaseInputData;

export type ViewBookmarksOutputData = UseCaseOutputData<{
	id: string;
	title: string;
}>[];

export class ViewBookmarksInteractor extends UseCaseInteractor<
	ViewBookmarksInputData,
	ViewBookmarksOutputData,
	{ bookmarkEntityGateway: BookmarkEntityGatewayBoundary }
> {
	/* Responses can resolve out of order: only the latest request may present, until `dispose`. */
	private latestRequest = 0;

	private unsubscribe: (() => void) | undefined;

	public override dispose() {
		this.unsubscribe?.();
		this.unsubscribe = undefined;
		this.latestRequest += 1;
	}

	/*
	 * Presents the bookmarks, then presents them again after every change until `dispose`, so a
	 * view stays in sync with changes made by other slices without importing them.
	 */
	public async execute() {
		this.unsubscribe ??= this.dependencies.bookmarkEntityGateway.subscribe(() => {
			void this.present();
		});

		await this.present();
	}

	private async present() {
		this.latestRequest += 1;

		const request = this.latestRequest;
		const results = await this.dependencies.bookmarkEntityGateway.getMany();

		if (request !== this.latestRequest) {
			return;
		}

		const presenterInput: ViewBookmarksOutputData = [];

		results.forEach(({ payload, type }) => {
			if (type === "failure") {
				presenterInput.push({ payload, type: "failure" });
			} else {
				presenterInput.push({
					payload: { id: payload.id.value, title: payload.title },
					type: "success",
				});
			}
		});

		this.presenter.display(presenterInput);
	}
}
