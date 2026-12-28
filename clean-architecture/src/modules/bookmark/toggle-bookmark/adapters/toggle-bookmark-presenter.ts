import { Presenter } from "../../../../shared/adapters";
import type { ToggleBookmarkOutputData } from "../use-cases/toggle-bookmark-use-case";
import type { ToggleBookmarkViewModel } from "./toggle-bookmark-view-model";

export class ToggleBookmarkPresenter extends Presenter<
	ToggleBookmarkOutputData,
	ToggleBookmarkViewModel
> {
	private isBookmarked = false;

	/*
	 * The last announcement: a synchronization (`check`) landing right after a change or a failure
	 * must not erase it.
	 */
	private message = "";

	public display({ payload, type }: ToggleBookmarkOutputData) {
		if (type === "failure") {
			this.message = this.formatFailure(payload);

			this.onViewModelChange({
				payload: { isBookmarked: this.isBookmarked, message: this.message },
				type: "success",
			});

			return;
		}

		const { title, hasChanged, isBookmarked } = payload;

		this.isBookmarked = isBookmarked;

		if (hasChanged) {
			this.message = isBookmarked ? `Bookmarked ${title}.` : "Bookmark removed.";
		}

		this.onViewModelChange({
			payload: { isBookmarked, message: this.message },
			type: "success",
		});
	}
}
