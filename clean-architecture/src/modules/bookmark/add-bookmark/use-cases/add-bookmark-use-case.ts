import type {
	UseCaseInputData,
	UseCaseInteractor,
	UseCaseInteractorFactory,
	UseCaseOutputData,
} from "../../../../shared";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities";

export type AddBookmarkInputData = UseCaseInputData<{
	id: string;
	title: string;
}>;

export type AddBookmarkInteractor = UseCaseInteractor<AddBookmarkInputData>;

export type AddBookmarkOutputData = UseCaseOutputData<{
	id: string;
	title: string;
}>;

export const createAddBookmarkInteractor: UseCaseInteractorFactory<
	AddBookmarkInteractor,
	AddBookmarkInputData,
	AddBookmarkOutputData,
	BookmarkEntityGatewayBoundary
> = (entityGateway, presenter) => {
	return {
		async execute({ id, title }) {
			const entity = entityGateway.toEntity({ id, title });

			if (entity.type === "failure") {
				presenter.display({ payload: entity.payload, type: "failure" });

				return;
			}

			const created = await entityGateway.create(entity.payload);

			if (created.type === "failure") {
				presenter.display({ payload: created.payload, type: "failure" });

				return;
			}

			presenter.display({
				payload: { id: created.payload.id.value, title: created.payload.title },
				type: "success",
			});
		},
	};
};
