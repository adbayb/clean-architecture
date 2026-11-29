import { describe, expect, test, vi } from "vitest";
import { createRemoveBookmarkInteractor } from "../use-cases/remove-bookmark";
import { createRemoveBookmarkController } from "./remove-bookmark-controller";
import { createRemoveBookmarkPresenter } from "./remove-bookmark-presenter";

describe(createRemoveBookmarkController, () => {
	test("should remove a bookmark and present confirmation", () => {
		const gateway = { remove: vi.fn() };
		const onViewModelChange = vi.fn<(message: string) => void>();
		const presenter = createRemoveBookmarkPresenter(onViewModelChange);

		const controller = createRemoveBookmarkController(
			createRemoveBookmarkInteractor(gateway, presenter),
		);

		controller.execute("1");
		expect(gateway.remove).toHaveBeenCalledExactlyOnceWith("1");
		expect(onViewModelChange).toHaveBeenCalledExactlyOnceWith("Bookmark removed.");
	});
});
