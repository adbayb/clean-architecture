import type { Presenter, PresenterFactory } from "../../../../shared/adapters";
import type { ToggleBookmarkOutputData } from "../use-cases/toggle-bookmark-use-case";
import type { ToggleBookmarkViewModel } from "./toggle-bookmark-view-model";

export type ToggleBookmarkPresenter = Presenter<ToggleBookmarkOutputData>;

export const createToggleBookmarkPresenter: PresenterFactory<
	ToggleBookmarkPresenter,
	ToggleBookmarkOutputData,
	ToggleBookmarkViewModel
> = (onViewModelChange) => {
	// A synchronization (`check`) can land right after a change: it must not erase its announcement.
	let message = "";

	return {
		display({ payload, type }) {
			if (type === "failure") {
				onViewModelChange({ payload: String(payload), type: "failure" });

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
