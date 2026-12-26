import type { ViewModel } from "../../../../shared/adapters";

/**
 * The toggle state, and the latest announcement (kept when a check changes nothing). A failure is
 * announced next to the last known state, which it does not change.
 */
export type ToggleBookmarkViewModel = Extract<
	ViewModel<{
		isBookmarked: boolean;
		message: string;
	}>,
	{ type: "success" }
>;
