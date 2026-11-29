export type PricedProduct = {
	readonly price: number;
};

export type SortProductsInput<Product extends PricedProduct> = {
	readonly direction: "ascending" | "descending";
	readonly products: readonly Product[];
};

export const createSortProductsInteractor = <Product extends PricedProduct>(presenter: {
	display: (products: Product[]) => void;
}) => {
	return {
		execute({ direction, products }: SortProductsInput<Product>) {
			presenter.display(sortProductsByPrice(products, direction));
		},
	};
};

export const sortProductsByPrice = <Product extends PricedProduct>(
	products: readonly Product[],
	direction: "ascending" | "descending",
): Product[] => {
	return products.toSorted((first, second) => {
		return direction === "ascending" ? first.price - second.price : second.price - first.price;
	});
};
