import type { ViewModel } from "../../../../shared";

export type GetProductsViewModel = ViewModel<{
	id: string;
	title: string;
	brand: string | undefined;
	formattedPrice: string;
	formattedTitle: string;
	price: number;
	thumbnail: string;
}>[];
