import type { ViewModel } from "../../../../shared/adapters";

export type GetProductsViewModel = ViewModel<{
	errors: string[];
	/** Whether a request is pending: the previous `products` stay displayed meanwhile. */
	isLoading: boolean;
	products: {
		id: string;
		title: string;
		brand: string | undefined;
		formattedPrice: string;
		formattedTitle: string;
		price: number;
		thumbnail: string;
	}[];
}>;
