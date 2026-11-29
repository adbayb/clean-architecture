import type { ViewModel } from "../../../../shared/adapters";

export type ViewBookmarksViewModel = ViewModel<{
	id: string;
	title: string;
}>[];
