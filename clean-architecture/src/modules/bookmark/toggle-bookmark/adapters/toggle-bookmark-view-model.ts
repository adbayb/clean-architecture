import type { ViewModel } from "../../../../shared/adapters";

/** The toggle state, and the latest announcement (kept when a check changes nothing). */
export type ToggleBookmarkViewModel = ViewModel<{
	isBookmarked: boolean;
	message: string;
}>;
