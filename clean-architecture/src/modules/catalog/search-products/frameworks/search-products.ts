import { createSearchProductsController } from "../adapters/search-products-controller";
import { createSearchProductsPresenter } from "../adapters/search-products-presenter";
import { createSearchProductsInteractor } from "../use-cases/search-products";
import type { SearchableProduct } from "../use-cases/search-products";

export const searchProducts = <Product extends SearchableProduct>(
	products: readonly Product[],
	query: string,
): Product[] => {
	let result: Product[] | undefined;

	const presenter = createSearchProductsPresenter<Product>((viewModel) => {
		result = viewModel;
	});

	const controller = createSearchProductsController(createSearchProductsInteractor(presenter));

	controller.execute({ products, query });

	if (!result) {
		throw new Error("Search products did not produce a result.");
	}

	return result;
};
