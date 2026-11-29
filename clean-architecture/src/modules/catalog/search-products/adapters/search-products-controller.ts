import type { SearchableProduct, SearchProductsInput } from "../use-cases/search-products";

export const createSearchProductsController = <Product extends SearchableProduct>(useCase: {
	execute: (input: SearchProductsInput<Product>) => void;
}) => {
	return {
		execute(input: SearchProductsInput<Product>) {
			useCase.execute(input);
		},
	};
};
