import { createSortProductsController } from "../adapters/sort-products-controller";
import { createSortProductsPresenter } from "../adapters/sort-products-presenter";
import { createSortProductsInteractor } from "../use-cases/sort-products";
import type { PricedProduct, SortProductsInput } from "../use-cases/sort-products";

export const sortProductsByPrice = <Product extends PricedProduct>(
	products: readonly Product[],
	direction: SortProductsInput<Product>["direction"],
): Product[] => {
	let result: Product[] | undefined;

	const presenter = createSortProductsPresenter<Product>((viewModel) => {
		result = viewModel;
	});

	const controller = createSortProductsController(createSortProductsInteractor(presenter));

	controller.execute({ direction, products });

	if (!result) {
		throw new Error("Sort products did not produce a result.");
	}

	return result;
};
