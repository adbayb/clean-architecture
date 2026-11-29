import type { ViewModel } from "../../../../shared";

export type GetProductsViewModel = ViewModel<{
	formattedPrice: string;
	formattedTitle: string;
	product: {
		id: string;
		title: string;
		brand: string | undefined;
		price: number;
		thumbnail: string;
	};
}>[];
