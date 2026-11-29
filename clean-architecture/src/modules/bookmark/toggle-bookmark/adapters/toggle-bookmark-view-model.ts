import type { ViewModel } from "../../../../shared";

/** The toggle state, and the announcement of the last change (empty until something changed). */
export type ToggleBookmarkViewModel = ViewModel<{
	isBookmarked: boolean;
	message: string;
}>;
