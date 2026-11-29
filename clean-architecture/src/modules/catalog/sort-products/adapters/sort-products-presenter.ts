import type { PricedProduct } from "../use-cases/sort-products";

export const createSortProductsPresenter = <Product extends PricedProduct>(
	onViewModelChange: (products: Product[]) => void,
) => {
	return {
		display(products: Product[]) {
			onViewModelChange(products);
		},
	};
};
