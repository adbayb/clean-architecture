import type {
	UseCaseInputData,
	UseCaseInteractor,
	UseCaseOutputBoundary,
	UseCaseOutputData,
} from "../../../../shared/use-cases";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities";

export type ViewBookmarksInputData = UseCaseInputData;

export type ViewBookmarksOutputData = UseCaseOutputData<{
	id: string;
	title: string;
}>[];

export class ViewBookmarksInteractor implements UseCaseInteractor<ViewBookmarksInputData> {
	private readonly entityGateway: BookmarkEntityGatewayBoundary;

	private readonly presenter: UseCaseOutputBoundary<ViewBookmarksOutputData>;

	public constructor(
		entityGateway: BookmarkEntityGatewayBoundary,
		presenter: UseCaseOutputBoundary<ViewBookmarksOutputData>,
	) {
		this.entityGateway = entityGateway;
		this.presenter = presenter;
	}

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
