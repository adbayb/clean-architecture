import { describe, expect, test, vi } from "vitest";
import { removeBookmark } from "./remove-bookmark";

describe(removeBookmark, () => {
	test("should send the product identity to the entity gateway", () => {
		const gateway = { remove: vi.fn() };

		removeBookmark(gateway, "1");
		expect(gateway.remove).toHaveBeenCalledExactlyOnceWith("1");
	});
});
