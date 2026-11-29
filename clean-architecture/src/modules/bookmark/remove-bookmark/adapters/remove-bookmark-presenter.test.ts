import { describe, expect, test, vi } from "vitest";
import { createRemoveBookmarkPresenter } from "./remove-bookmark-presenter";

describe(createRemoveBookmarkPresenter, () => {
	test("should present a confirmation or a failure message", () => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();
		const presenter = createRemoveBookmarkPresenter(onViewModelChange);

		presenter.display({ payload: { id: "1" }, type: "success" });
		presenter.display({ payload: new Error("Unavailable"), type: "failure" });

		expect(onViewModelChange).toHaveBeenNthCalledWith(1, {
			payload: "Bookmark removed.",
			type: "success",
		});

		expect(onViewModelChange).toHaveBeenNthCalledWith(2, {
			payload: "Error: Unavailable",
			type: "failure",
		});
	});
});
