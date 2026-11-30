import { describe, expect, test, vi } from "vitest";
import { createViewBookmarksPresenter } from "./view-bookmarks-presenter";

describe(createViewBookmarksPresenter, () => {
	test("should map output data to a view model", () => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();

		createViewBookmarksPresenter(onViewModelChange).display([
			{ payload: { id: "1", title: "Coffee" }, type: "success" },
			{ payload: new Error("Unavailable"), type: "failure" },
		]);

		expect(onViewModelChange).toHaveBeenCalledExactlyOnceWith([
			{ payload: { id: "1", title: "Coffee" }, type: "success" },
			{ payload: "Error: Unavailable", type: "failure" },
		]);
	});
});
