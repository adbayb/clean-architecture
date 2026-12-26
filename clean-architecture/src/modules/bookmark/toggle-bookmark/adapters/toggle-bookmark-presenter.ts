import { Presenter } from "../../../../shared/adapters";
import type { ToggleBookmarkOutputData } from "../use-cases/toggle-bookmark-use-case";
import type { ToggleBookmarkViewModel } from "./toggle-bookmark-view-model";

export class ToggleBookmarkPresenter extends Presenter<
	ToggleBookmarkOutputData,
	ToggleBookmarkViewModel
> {
	/* The last known state: a failure must not make the view forget it. */
	private isBookmarked = false;

	/*
	 * The last announcement: a synchronization (`check`) landing right after a change or a failure
	 * must not erase it.
	 */
	private message = "";

	public display({ payload, type }: ToggleBookmarkOutputData) {
		if (type === "failure") {
			this.message = this.formatFailure(payload);
		} else {
			this.isBookmarked = payload.isBookmarked;

			if (payload.hasChanged) {
				this.message = payload.isBookmarked
					? `Bookmarked ${payload.title}.`
					: "Bookmark removed.";
			}
		}

		this.onViewModelChange({
			payload: { isBookmarked: this.isBookmarked, message: this.message },
			type: "success",
		});
	}
}
