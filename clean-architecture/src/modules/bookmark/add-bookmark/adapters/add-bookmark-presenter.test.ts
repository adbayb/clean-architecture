import { describe, expect, test, vi } from "vitest";
import { createAddBookmarkPresenter } from "./add-bookmark-presenter";

describe(createAddBookmarkPresenter, () => {
	test("should present a confirmation or a failure message", () => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();
		const presenter = createAddBookmarkPresenter(onViewModelChange);

		presenter.display({ payload: { id: "1", title: "Coffee" }, type: "success" });
		presenter.display({ payload: new Error("Unavailable"), type: "failure" });

		expect(onViewModelChange).toHaveBeenNthCalledWith(1, {
			payload: "Bookmarked Coffee.",
			type: "success",
		});

		expect(onViewModelChange).toHaveBeenNthCalledWith(2, {
			payload: "Error: Unavailable",
			type: "failure",
		});
	});
});
