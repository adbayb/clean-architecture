import type {
	UseCaseInputData,
	UseCaseInteractor,
	UseCaseOutputBoundary,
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

export type ToggleBookmarkOutputData = UseCaseOutputData<{
	id: string;
	title: string;
	hasChanged: boolean;
	isBookmarked: boolean;
}>;

export class ToggleBookmarkInteractor implements UseCaseInteractor<ToggleBookmarkInputData> {
	private readonly entityGateway: BookmarkEntityGatewayBoundary;

	private readonly presenter: UseCaseOutputBoundary<ToggleBookmarkOutputData>;

	public constructor(
		entityGateway: BookmarkEntityGatewayBoundary,
		presenter: UseCaseOutputBoundary<ToggleBookmarkOutputData>,
	) {
		this.entityGateway = entityGateway;
		this.presenter = presenter;
	}

	public async execute({ id, title, intent }: ToggleBookmarkInputData) {
		const results = await this.entityGateway.getMany();

		const failed = results.find((result) => {
			return result.type === "failure";
		});

		// An unreadable bookmark list must not be mistaken for "not bookmarked".
		if (failed?.type === "failure") {
			this.presenter.display({ payload: failed.payload, type: "failure" });

			return;
		}

		const isBookmarked = results.some((result) => {
			return result.type === "success" && result.payload.id.value === id;
		});

		if (intent === "check") {
			this.presenter.display({
				payload: { id, title, hasChanged: false, isBookmarked },
				type: "success",
			});

			return;
		}

		if (isBookmarked) {
			const removed = await this.entityGateway.remove(id);

			this.presenter.display(
				removed.type === "failure"
					? { payload: removed.payload, type: "failure" }
					: {
							payload: { id, title, hasChanged: true, isBookmarked: false },
							type: "success",
						},
			);

			return;
		}

		const entity = this.entityGateway.toEntity({ id, title });

		if (entity.type === "failure") {
			this.presenter.display({ payload: entity.payload, type: "failure" });

			return;
		}

		const created = await this.entityGateway.create(entity.payload);

		this.presenter.display(
			created.type === "failure"
				? { payload: created.payload, type: "failure" }
				: {
						payload: { id, title, hasChanged: true, isBookmarked: true },
						type: "success",
					},
		);
	}
}
