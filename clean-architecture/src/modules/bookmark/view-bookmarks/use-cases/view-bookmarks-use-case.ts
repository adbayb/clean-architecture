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
	BookmarkEntityGatewayBoundary
> {
	private unsubscribe: (() => void) | undefined;

	public override dispose() {
		this.unsubscribe?.();
		this.unsubscribe = undefined;
	}

	/*
	 * Presents the bookmarks, then presents them again after every change until `dispose`, so a
	 * view stays in sync with changes made by other slices without importing them.
	 */
	public async execute() {
		this.unsubscribe ??= this.entityGateway.subscribe(() => {
			void this.present();
		});

		await this.present();
	}

	private async present() {
		const results = await this.entityGateway.getMany();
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
