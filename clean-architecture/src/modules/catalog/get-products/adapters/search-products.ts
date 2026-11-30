type SearchableProduct = {
	readonly title: string;
	readonly brand: string | undefined;
};

export const searchProducts = <Product extends SearchableProduct>(
	products: readonly Product[],
	query: string,
): Product[] => {
	const searchTerm = query.trim().toLowerCase();

	return products.filter(({ title, brand }) => {
		return (
			title.toLocaleUpperCase().toLowerCase().includes(searchTerm) ||
			brand?.toLowerCase().includes(searchTerm) === true
		);
	});
};
