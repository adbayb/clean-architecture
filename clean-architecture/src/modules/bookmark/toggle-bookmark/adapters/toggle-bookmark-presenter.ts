import type { Presenter, PresenterFactory } from "../../../../shared/adapters";
import type { ToggleBookmarkOutputData } from "../use-cases/toggle-bookmark-use-case";
import type { ToggleBookmarkViewModel } from "./toggle-bookmark-view-model";

export type ToggleBookmarkPresenter = Presenter<ToggleBookmarkOutputData>;

export const createToggleBookmarkPresenter: PresenterFactory<
	ToggleBookmarkPresenter,
	ToggleBookmarkOutputData,
	ToggleBookmarkViewModel
> = (onViewModelChange) => {
	/*
	 * The last announcement: a synchronization (`check`) landing right after a change or a failure
	 * must not erase it.
	 */
	let message = "";

	return {
		display({ payload, type }) {
			if (type === "failure") {
				message = String(payload);
				onViewModelChange({ payload: message, type: "failure" });

				return;
			}

			const { title, hasChanged, isBookmarked } = payload;

			if (hasChanged) {
				message = isBookmarked ? `Bookmarked ${title}.` : "Bookmark removed.";
			}

			onViewModelChange({ payload: { isBookmarked, message }, type: "success" });
		},
	};
};
