import { describe, expect, test, vi } from "vitest";
import { createAddBookmarkInteractor } from "./add-bookmark";

describe(createAddBookmarkInteractor, () => {
	test("should send the bookmark to the entity gateway and display it", () => {
		const gateway = { create: vi.fn() };
		const presenter = { display: vi.fn() };
		const bookmark = { title: "Tea", productId: "2" };

		createAddBookmarkInteractor(gateway, presenter).execute(bookmark);
		expect(gateway.create).toHaveBeenCalledExactlyOnceWith(bookmark);
		expect(presenter.display).toHaveBeenCalledExactlyOnceWith(bookmark);
	});
});
