import { describe, expect, test, vi } from "vitest";
import { ViewBookmarksController } from "./view-bookmarks-controller";

describe(ViewBookmarksController, () => {
	test("should execute the use case", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };

		await new ViewBookmarksController(useCase).execute();
		expect(useCase.execute).toHaveBeenCalledExactlyOnceWith({});
	});

	test("should not leak the use case output", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue("leak") };

		await expect(new ViewBookmarksController(useCase).execute()).resolves.toBeUndefined();
	});
});
