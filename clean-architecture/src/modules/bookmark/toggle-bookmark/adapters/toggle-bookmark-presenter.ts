import type { Presenter } from "../../../../shared/adapters";
import type { ToggleBookmarkOutputData } from "../use-cases/toggle-bookmark-use-case";
import type { ToggleBookmarkViewModel } from "./toggle-bookmark-view-model";

export class ToggleBookmarkPresenter implements Presenter<ToggleBookmarkOutputData> {
	private readonly onViewModelChange: (input: ToggleBookmarkViewModel) => void;

	public constructor(onViewModelChange: (input: ToggleBookmarkViewModel) => void) {
		this.onViewModelChange = onViewModelChange;
	}

	public display({ payload, type }: ToggleBookmarkOutputData) {
		if (type === "failure") {
			this.onViewModelChange({ payload: String(payload), type: "failure" });

			return;
		}

		const { title, hasChanged, isBookmarked } = payload;
		let message = "";

		if (hasChanged) {
			message = isBookmarked ? `Bookmarked ${title}.` : "Bookmark removed.";
		}

		this.onViewModelChange({ payload: { isBookmarked, message }, type: "success" });
	}
}
