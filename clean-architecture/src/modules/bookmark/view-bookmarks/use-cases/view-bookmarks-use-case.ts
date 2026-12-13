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
	public async execute() {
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
