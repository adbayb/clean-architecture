import { describe, expect, test, vi } from "vitest";
import { createViewBookmarksController } from "./view-bookmarks-controller";

describe(createViewBookmarksController, () => {
	test("should execute the use case", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };

		await createViewBookmarksController(useCase).execute({});
		expect(useCase.execute).toHaveBeenCalledExactlyOnceWith({});
	});
});
