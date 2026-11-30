import type { Controller, ControllerFactory } from "../../../../shared/adapters";
import type { GetProductsInputData } from "../use-cases/get-products-use-case";

export type GetProductsController = Controller;

export const createGetProductsController: ControllerFactory<
	GetProductsController,
	GetProductsInputData
> = (useCase) => {
	return {
		async execute() {
			await useCase.execute({});
		},
	};
};
