import type { Presenter } from "../../../../shared/adapters";
import type { ViewBookmarksOutputData } from "../use-cases/view-bookmarks-use-case";
import type { ViewBookmarksViewModel } from "./view-bookmarks-view-model";

export class ViewBookmarksPresenter implements Presenter<ViewBookmarksOutputData> {
	private readonly onViewModelChange: (input: ViewBookmarksViewModel) => void;

	public constructor(onViewModelChange: (input: ViewBookmarksViewModel) => void) {
		this.onViewModelChange = onViewModelChange;
	}

	public display(input: ViewBookmarksOutputData) {
		const viewModel: ViewBookmarksViewModel = input.map(({ payload, type }) => {
			if (type === "failure") {
				return { payload: String(payload), type: "failure" };
			}

			return { payload: { id: payload.id, title: payload.title }, type: "success" };
		});

		this.onViewModelChange(viewModel);
	}
}
