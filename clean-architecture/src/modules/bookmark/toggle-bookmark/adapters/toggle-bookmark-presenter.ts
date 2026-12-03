import type { Presenter } from "../../../../shared/adapters";
import type { ToggleBookmarkOutputData } from "../use-cases/toggle-bookmark-use-case";
import type { ToggleBookmarkViewModel } from "./toggle-bookmark-view-model";

export class ToggleBookmarkPresenter implements Presenter<ToggleBookmarkOutputData> {
	/*
	 * The last announcement: a synchronization (`check`) landing right after a change or a failure
	 * must not erase it.
	 */
	private message = "";

	private readonly onViewModelChange: (input: ToggleBookmarkViewModel) => void;

	public constructor(onViewModelChange: (input: ToggleBookmarkViewModel) => void) {
		this.onViewModelChange = onViewModelChange;
	}

	public display({ payload, type }: ToggleBookmarkOutputData) {
		if (type === "failure") {
			this.message = String(payload);
			this.onViewModelChange({ payload: this.message, type: "failure" });

			return;
		}

		const { title, hasChanged, isBookmarked } = payload;

		if (hasChanged) {
			this.message = isBookmarked ? `Bookmarked ${title}.` : "Bookmark removed.";
		}

		this.onViewModelChange({
			payload: { isBookmarked, message: this.message },
			type: "success",
		});
	}
}
