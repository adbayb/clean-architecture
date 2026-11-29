import type { ViewModel } from "../../../../shared";

/** The toggle state, and the announcement of the last change (empty until something changed). */
export type ToggleBookmarkViewModel = ViewModel<{
	isBookmarked: boolean;
	message: string;
}>;

export const initialToggleBookmarkViewModel: ToggleBookmarkViewModel = {
	payload: { isBookmarked: false, message: "" },
	type: "success",
};

/**
 * Synchronizations (`check`) report the state without a message: they must not erase the
 * announcement of a change that happened just before.
 *
 * @param previous - The current view model.
 * @param next - The view model that has just been presented.
 * @returns The view model to render.
 */
export const mergeToggleBookmarkViewModel = (
	previous: ToggleBookmarkViewModel,
	next: ToggleBookmarkViewModel,
): ToggleBookmarkViewModel => {
	if (previous.type === "failure" || next.type === "failure" || next.payload.message !== "") {
		return next;
	}

	return {
		payload: { isBookmarked: next.payload.isBookmarked, message: previous.payload.message },
		type: "success",
	};
};
