import { describe, expect, test, vi } from "vitest";
import { DomainError } from "../../../../shared/entities";
import { ViewBookmarksPresenter } from "./view-bookmarks-presenter";

describe(ViewBookmarksPresenter, () => {
	test("should present the bookmarks next to distinct errors", () => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();

		new ViewBookmarksPresenter(onViewModelChange).display([
			{ payload: { id: "1", title: "Coffee" }, type: "success" },
			{ payload: new DomainError("unavailable", "First"), type: "failure" },
			{ payload: new DomainError("unavailable", "Second"), type: "failure" },
		]);

		expect(onViewModelChange).toHaveBeenCalledExactlyOnceWith({
			payload: {
				bookmarks: [{ id: "1", title: "Coffee" }],
				errors: ["The service is unavailable. Please try again later."],
			},
			type: "success",
		});
	});
});
