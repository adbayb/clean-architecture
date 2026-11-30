import type { Controller } from "../../../../shared/adapters";
import type { UseCaseInputBoundary } from "../../../../shared/use-cases";
import type { GetProductsInputData } from "../use-cases/get-products-use-case";

export class GetProductsController implements Controller {
	private readonly useCase: UseCaseInputBoundary<GetProductsInputData>;

	public constructor(useCase: UseCaseInputBoundary<GetProductsInputData>) {
		this.useCase = useCase;
	}

	public async execute() {
		await this.useCase.execute({});
	}
}
