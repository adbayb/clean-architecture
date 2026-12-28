import { Presenter } from "../../../../shared/adapters";
import type { ViewBookmarksOutputData } from "../use-cases/view-bookmarks-use-case";
import type { ViewBookmarksViewModel } from "./view-bookmarks-view-model";

export class ViewBookmarksPresenter extends Presenter<
	ViewBookmarksOutputData,
	ViewBookmarksViewModel
> {
	public display(input: ViewBookmarksOutputData) {
		const viewModel: ViewBookmarksViewModel = input.map(({ payload, type }) => {
			if (type === "failure") {
				return { payload: this.formatFailure(payload), type: "failure" };
			}

			return { payload: { id: payload.id, title: payload.title }, type: "success" };
		});

		this.onViewModelChange(viewModel);
	}
}
