import type { PricedProduct, SortProductsInput } from "../use-cases/sort-products";

export const createSortProductsController = <Product extends PricedProduct>(useCase: {
	execute: (input: SortProductsInput<Product>) => void;
}) => {
	return {
		execute(input: SortProductsInput<Product>) {
			useCase.execute(input);
		},
	};
};
