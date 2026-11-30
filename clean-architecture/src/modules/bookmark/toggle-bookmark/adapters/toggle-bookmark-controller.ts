import type { Controller } from "../../../../shared/adapters";
import type { UseCaseInputBoundary } from "../../../../shared/use-cases";
import type { ToggleBookmarkInputData } from "../use-cases/toggle-bookmark-use-case";

export class ToggleBookmarkController implements Controller<ToggleBookmarkInputData> {
	private readonly useCase: UseCaseInputBoundary<ToggleBookmarkInputData>;

	public constructor(useCase: UseCaseInputBoundary<ToggleBookmarkInputData>) {
		this.useCase = useCase;
	}

	public async execute(input: ToggleBookmarkInputData) {
		await this.useCase.execute(input);
	}
}
