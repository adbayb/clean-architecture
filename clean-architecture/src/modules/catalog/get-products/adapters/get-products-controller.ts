import { Controller } from "../../../../shared/adapters";
import type { GetProductsInputData } from "../use-cases/get-products-use-case";

export class GetProductsController extends Controller<GetProductsInputData> {
	public async execute() {
		await this.useCase.execute({});
	}
}
