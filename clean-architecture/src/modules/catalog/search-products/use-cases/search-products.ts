export type SearchableProduct = {
	readonly title: string;
	readonly brand: string | undefined;
};

export type SearchProductsInput<Product extends SearchableProduct> = {
	readonly products: readonly Product[];
	readonly query: string;
};

export const createSearchProductsInteractor = <Product extends SearchableProduct>(presenter: {
	display: (products: Product[]) => void;
}) => {
	return {
		execute({ products, query }: SearchProductsInput<Product>) {
			presenter.display(searchProducts(products, query));
		},
	};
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
