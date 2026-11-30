import { describe, expect, test, vi } from "vitest";
import { createToggleBookmarkPresenter } from "./toggle-bookmark-presenter";

const base = { id: "1", title: "Coffee" };

describe(createToggleBookmarkPresenter, () => {
	test.each([
		["added", { ...base, hasChanged: true, isBookmarked: true }, "Bookmarked Coffee."],
		["removed", { ...base, hasChanged: true, isBookmarked: false }, "Bookmark removed."],
		["unchanged", { ...base, hasChanged: false, isBookmarked: true }, ""],
	])("should present a %s bookmark", (_name, payload, message) => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();

		createToggleBookmarkPresenter(onViewModelChange).display({ payload, type: "success" });

		expect(onViewModelChange).toHaveBeenCalledExactlyOnceWith({
			payload: { isBookmarked: payload.isBookmarked, message },
			type: "success",
		});
	});

	test("should present a failure message", () => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();

		createToggleBookmarkPresenter(onViewModelChange).display({
			payload: new Error("Unavailable"),
			type: "failure",
		});

		expect(onViewModelChange).toHaveBeenCalledExactlyOnceWith({
			payload: "Error: Unavailable",
			type: "failure",
		});
	});

	test("should keep the last announcement when the state is only checked afterwards", () => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();
		const presenter = createToggleBookmarkPresenter(onViewModelChange);

		presenter.display({
			payload: { ...base, hasChanged: true, isBookmarked: true },
			type: "success",
		});

		presenter.display({
			payload: { ...base, hasChanged: false, isBookmarked: true },
			type: "success",
		});

		expect(onViewModelChange).toHaveBeenLastCalledWith({
			payload: { isBookmarked: true, message: "Bookmarked Coffee." },
			type: "success",
		});
	});
});
