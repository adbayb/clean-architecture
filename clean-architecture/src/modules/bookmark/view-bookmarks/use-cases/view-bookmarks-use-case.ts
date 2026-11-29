import type {
	UseCaseInputData,
	UseCaseInteractor,
	UseCaseInteractorFactory,
	UseCaseOutputData,
} from "../../../../shared/use-cases";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities";

export type ViewBookmarksInputData = UseCaseInputData;
export type ViewBookmarksInteractor = UseCaseInteractor<ViewBookmarksInputData>;

export type ViewBookmarksOutputData = UseCaseOutputData<{
	id: string;
	title: string;
}>[];

export const createViewBookmarksInteractor: UseCaseInteractorFactory<
	ViewBookmarksInteractor,
	ViewBookmarksInputData,
	ViewBookmarksOutputData,
	BookmarkEntityGatewayBoundary
> = (entityGateway, presenter) => {
	return {
		async execute() {
			const results = await entityGateway.getMany();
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

			presenter.display(presenterInput);
		},
	};
};
