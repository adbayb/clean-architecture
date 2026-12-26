import { describe, expect, test, vi } from "vitest";
import { DomainError } from "../../../../shared/entities";
import { ToggleBookmarkPresenter } from "./toggle-bookmark-presenter";

const base = { id: "1", title: "Coffee" };

describe(ToggleBookmarkPresenter, () => {
	test.each([
		["added", { ...base, hasChanged: true, isBookmarked: true }, "Bookmarked Coffee."],
		["removed", { ...base, hasChanged: true, isBookmarked: false }, "Bookmark removed."],
		["unchanged", { ...base, hasChanged: false, isBookmarked: true }, ""],
	])("should present a %s bookmark", (_name, payload, message) => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();

		new ToggleBookmarkPresenter(onViewModelChange).display({ payload, type: "success" });

		expect(onViewModelChange).toHaveBeenCalledExactlyOnceWith({
			payload: { isBookmarked: payload.isBookmarked, message },
			type: "success",
		});
	});

	test("should keep the last announcement when a check changes nothing", () => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();
		const presenter = new ToggleBookmarkPresenter(onViewModelChange);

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

	test("should announce a failure without forgetting the last known state", () => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();
		const presenter = new ToggleBookmarkPresenter(onViewModelChange);

		presenter.display({
			payload: { ...base, hasChanged: false, isBookmarked: true },
			type: "success",
		});

		presenter.display({
			payload: new DomainError("unavailable", "Unavailable"),
			type: "failure",
		});

		expect(onViewModelChange).toHaveBeenLastCalledWith({
			payload: {
				isBookmarked: true,
				message: "The service is unavailable. Please try again later.",
			},
			type: "success",
		});
	});
});
