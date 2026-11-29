import { describe, expect, test, vi } from "vitest";
import { createAddBookmarkInteractor } from "../use-cases/add-bookmark";
import { createAddBookmarkController } from "./add-bookmark-controller";
import { createAddBookmarkPresenter } from "./add-bookmark-presenter";

describe(createAddBookmarkController, () => {
	test("should add a bookmark and present confirmation", () => {
		const gateway = { create: vi.fn() };
		const onViewModelChange = vi.fn<(message: string) => void>();
		const presenter = createAddBookmarkPresenter(onViewModelChange);

		const controller = createAddBookmarkController(
			createAddBookmarkInteractor(gateway, presenter),
		);

		const bookmark = { title: "Coffee", productId: "1" };

		controller.execute(bookmark);
		expect(gateway.create).toHaveBeenCalledExactlyOnceWith(bookmark);
		expect(onViewModelChange).toHaveBeenCalledExactlyOnceWith("Bookmarked Coffee.");
	});
});
