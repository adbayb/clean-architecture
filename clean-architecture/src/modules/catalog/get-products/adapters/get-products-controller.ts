import type { Controller, ControllerFactory } from "../../../../shared";
import type { GetProductsInputData } from "../use-cases/get-products-use-case";

export type GetProductsController = Controller;

export const createGetProductsController: ControllerFactory<
	GetProductsController,
	GetProductsInputData
> = (useCase) => {
	return {
		async execute() {
			return useCase.execute({});
		},
	};
};
