import type { Controller } from "../../../../shared/adapters";
import type { UseCaseInputBoundary } from "../../../../shared/use-cases";
import type { ViewBookmarksInputData } from "../use-cases/view-bookmarks-use-case";

export class ViewBookmarksController implements Controller {
	private readonly useCase: UseCaseInputBoundary<ViewBookmarksInputData>;

	public constructor(useCase: UseCaseInputBoundary<ViewBookmarksInputData>) {
		this.useCase = useCase;
	}

	public async execute() {
		await this.useCase.execute({});
	}
}
