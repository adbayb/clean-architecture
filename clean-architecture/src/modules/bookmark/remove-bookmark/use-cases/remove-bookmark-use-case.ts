import type {
	UseCaseInputData,
	UseCaseInteractor,
	UseCaseInteractorFactory,
	UseCaseOutputData,
} from "../../../../shared";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities";

export type RemoveBookmarkInputData = UseCaseInputData<{
	id: string;
}>;

export type RemoveBookmarkInteractor = UseCaseInteractor<RemoveBookmarkInputData>;

export type RemoveBookmarkOutputData = UseCaseOutputData<{
	id: string;
}>;

export const createRemoveBookmarkInteractor: UseCaseInteractorFactory<
	RemoveBookmarkInteractor,
	RemoveBookmarkInputData,
	RemoveBookmarkOutputData,
	BookmarkEntityGatewayBoundary
> = (entityGateway, presenter) => {
	return {
		async execute({ id }) {
			const removed = await entityGateway.remove(id);

			if (removed.type === "failure") {
				presenter.display({ payload: removed.payload, type: "failure" });

				return;
			}

			if (!removed.payload) {
				presenter.display({
					payload: new Error(`The bookmark \`${id}\` does not exist.`),
					type: "failure",
				});

				return;
			}

			presenter.display({ payload: { id }, type: "success" });
		},
	};
};
