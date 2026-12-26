import { Presenter } from "../../../../shared/adapters";
import type { ViewBookmarksOutputData } from "../use-cases/view-bookmarks-use-case";
import type { ViewBookmarksViewModel } from "./view-bookmarks-view-model";

export class ViewBookmarksPresenter extends Presenter<
	ViewBookmarksOutputData,
	ViewBookmarksViewModel
> {
	public display(input: ViewBookmarksOutputData) {
		const bookmarks = input.flatMap(({ payload, type }) => {
			return type === "success" ? [{ id: payload.id, title: payload.title }] : [];
		});

		const failures = input.flatMap(({ payload, type }) => {
			return type === "failure" ? [payload] : [];
		});

		this.onViewModelChange({
			payload: { bookmarks, errors: this.formatFailures(failures) },
			type: "success",
		});
	}
}
