import { describe, expect, test, vi } from "vitest";
import { DomainError } from "../../../../shared/entities";
import { ViewBookmarksPresenter } from "./view-bookmarks-presenter";

describe(ViewBookmarksPresenter, () => {
	test("should map output data to a view model", () => {
		const onViewModelChange = vi.fn<(viewModel: unknown) => void>();

		new ViewBookmarksPresenter(onViewModelChange).display([
			{ payload: { id: "1", title: "Coffee" }, type: "success" },
			{ payload: new DomainError("unavailable", "Unavailable"), type: "failure" },
		]);

		expect(onViewModelChange).toHaveBeenCalledExactlyOnceWith([
			{ payload: { id: "1", title: "Coffee" }, type: "success" },
			{ payload: "The service is unavailable. Please try again later.", type: "failure" },
		]);
	});
});
