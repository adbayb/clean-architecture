import { describe, expect, test, vi } from "vitest";
import { createRemoveBookmarkInteractor } from "./remove-bookmark";

describe(createRemoveBookmarkInteractor, () => {
	test("should send the product identity to the entity gateway and display the removal", () => {
		const gateway = { remove: vi.fn() };
		const presenter = { display: vi.fn() };

		createRemoveBookmarkInteractor(gateway, presenter).execute("1");
		expect(gateway.remove).toHaveBeenCalledExactlyOnceWith("1");
		expect(presenter.display).toHaveBeenCalledExactlyOnceWith("1");
	});
});
