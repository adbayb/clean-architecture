import type { ViewModel } from "../../../../shared/adapters";

export type GetProductsViewModel = ViewModel<{
	id: string;
	title: string;
	brand: string | undefined;
	formattedPrice: string;
	formattedTitle: string;
	price: number;
	thumbnail: string;
}>[];
