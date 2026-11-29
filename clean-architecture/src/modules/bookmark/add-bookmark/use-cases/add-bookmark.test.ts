import { describe, expect, test, vi } from "vitest";
import { addBookmark } from "./add-bookmark";

describe(addBookmark, () => {
	test("should send the bookmark to the entity gateway", () => {
		const gateway = { create: vi.fn() };
		const bookmark = { title: "Tea", productId: "2" };

		addBookmark(gateway, bookmark);
		expect(gateway.create).toHaveBeenCalledExactlyOnceWith(bookmark);
	});
});
