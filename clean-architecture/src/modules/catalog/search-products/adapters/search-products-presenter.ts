import type { SearchableProduct } from "../use-cases/search-products";

export const createSearchProductsPresenter = <Product extends SearchableProduct>(
	onViewModelChange: (products: Product[]) => void,
) => {
	return {
		display(products: Product[]) {
			onViewModelChange(products);
		},
	};
};
