type PricedProduct = {
	readonly price: number;
};

export const sortProductsByPrice = <Product extends PricedProduct>(
	products: readonly Product[],
	direction: "ascending" | "descending",
): Product[] => {
	return products.toSorted((first, second) => {
		return direction === "ascending" ? first.price - second.price : second.price - first.price;
	});
};
