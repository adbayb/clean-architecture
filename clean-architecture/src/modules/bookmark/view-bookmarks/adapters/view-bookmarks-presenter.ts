import type { Presenter, PresenterFactory } from "../../../../shared/adapters";
import type { ViewBookmarksOutputData } from "../use-cases/view-bookmarks-use-case";
import type { ViewBookmarksViewModel } from "./view-bookmarks-view-model";

export type ViewBookmarksPresenter = Presenter<ViewBookmarksOutputData>;

export const createViewBookmarksPresenter: PresenterFactory<
	ViewBookmarksPresenter,
	ViewBookmarksOutputData,
	ViewBookmarksViewModel
> = (onViewModelChange) => {
	return {
		display(input) {
			const viewModel: ViewBookmarksViewModel = input.map(({ payload, type }) => {
				if (type === "failure") {
					return { payload: String(payload), type: "failure" };
				}

				return { payload: { id: payload.id, title: payload.title }, type: "success" };
			});

			onViewModelChange(viewModel);
		},
	};
};
