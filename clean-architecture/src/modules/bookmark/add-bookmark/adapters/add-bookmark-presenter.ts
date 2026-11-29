import type { Presenter, PresenterFactory } from "../../../../shared";
import type { AddBookmarkOutputData } from "../use-cases/add-bookmark-use-case";
import type { AddBookmarkViewModel } from "./add-bookmark-view-model";

export type AddBookmarkPresenter = Presenter<AddBookmarkOutputData>;

export const createAddBookmarkPresenter: PresenterFactory<
	AddBookmarkPresenter,
	AddBookmarkOutputData,
	AddBookmarkViewModel
> = (onViewModelChange) => {
	return {
		display({ payload, type }) {
			if (type === "failure") {
				onViewModelChange({ payload: String(payload), type: "failure" });

				return;
			}

			onViewModelChange({ payload: `Bookmarked ${payload.title}.`, type: "success" });
		},
	};
};
