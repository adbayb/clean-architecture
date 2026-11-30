import type { ViewModel } from "../../../../shared/adapters";

/** The toggle state, and the announcement of this change (empty when nothing changed). */
export type ToggleBookmarkViewModel = ViewModel<{
	isBookmarked: boolean;
	message: string;
}>;
