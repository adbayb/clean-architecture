import type {
	UseCaseInputData,
	UseCaseInteractor,
	UseCaseInteractorFactory,
	UseCaseOutputData,
} from "../../../../shared/use-cases";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities";

/**
 * A bookmark toggle is one capability with two intents sharing the same lookup: `check` reports
 * whether the product is bookmarked, `toggle` flips it.
 */
export type ToggleBookmarkInputData = UseCaseInputData<{
	id: string;
	title: string;
	intent: "check" | "toggle";
}>;

export type ToggleBookmarkInteractor = UseCaseInteractor<ToggleBookmarkInputData>;

export type ToggleBookmarkOutputData = UseCaseOutputData<{
	id: string;
	title: string;
	hasChanged: boolean;
	isBookmarked: boolean;
}>;

export const createToggleBookmarkInteractor: UseCaseInteractorFactory<
	ToggleBookmarkInteractor,
	ToggleBookmarkInputData,
	ToggleBookmarkOutputData,
	BookmarkEntityGatewayBoundary
> = (entityGateway, presenter) => {
	return {
		async execute({ id, title, intent }) {
			const results = await entityGateway.getMany();

			const failed = results.find((result) => {
				return result.type === "failure";
			});

			// An unreadable bookmark list must not be mistaken for "not bookmarked".
			if (failed?.type === "failure") {
				presenter.display({ payload: failed.payload, type: "failure" });

				return;
			}

			const isBookmarked = results.some((result) => {
				return result.type === "success" && result.payload.id.value === id;
			});

			if (intent === "check") {
				presenter.display({
					payload: { id, title, hasChanged: false, isBookmarked },
					type: "success",
				});

				return;
			}

			if (isBookmarked) {
				const removed = await entityGateway.remove(id);

				presenter.display(
					removed.type === "failure"
						? { payload: removed.payload, type: "failure" }
						: {
								payload: { id, title, hasChanged: true, isBookmarked: false },
								type: "success",
							},
				);

				return;
			}

			const entity = entityGateway.toEntity({ id, title });

			if (entity.type === "failure") {
				presenter.display({ payload: entity.payload, type: "failure" });

				return;
			}

			const created = await entityGateway.create(entity.payload);

			presenter.display(
				created.type === "failure"
					? { payload: created.payload, type: "failure" }
					: {
							payload: { id, title, hasChanged: true, isBookmarked: true },
							type: "success",
						},
			);
		},
	};
};
