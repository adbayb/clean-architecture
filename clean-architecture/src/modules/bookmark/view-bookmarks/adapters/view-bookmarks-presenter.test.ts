import { describe, expect, test, vi } from "vitest";
import { ViewBookmarksPresenter } from "./view-bookmarks-presenter";

describe(ViewBookmarksPresenter, () => {
	test("should map output data to a view model", () => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();

		new ViewBookmarksPresenter(onViewModelChange).display([
			{ payload: { id: "1", title: "Coffee" }, type: "success" },
			{ payload: new Error("Unavailable"), type: "failure" },
		]);

		expect(onViewModelChange).toHaveBeenCalledExactlyOnceWith([
			{ payload: { id: "1", title: "Coffee" }, type: "success" },
			{ payload: "Error: Unavailable", type: "failure" },
		]);
	});
});
