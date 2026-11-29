import type { Presenter, PresenterFactory } from "../../../../shared";
import type { RemoveBookmarkOutputData } from "../use-cases/remove-bookmark-use-case";
import type { RemoveBookmarkViewModel } from "./remove-bookmark-view-model";

export type RemoveBookmarkPresenter = Presenter<RemoveBookmarkOutputData>;

export const createRemoveBookmarkPresenter: PresenterFactory<
	RemoveBookmarkPresenter,
	RemoveBookmarkOutputData,
	RemoveBookmarkViewModel
> = (onViewModelChange) => {
	return {
		display({ payload, type }) {
			if (type === "failure") {
				onViewModelChange({ payload: String(payload), type: "failure" });

				return;
			}

			onViewModelChange({ payload: "Bookmark removed.", type: "success" });
		},
	};
};
