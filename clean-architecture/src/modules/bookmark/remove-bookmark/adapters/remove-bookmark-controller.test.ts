import { describe, expect, test, vi } from "vitest";
import { createRemoveBookmarkController } from "./remove-bookmark-controller";

describe(createRemoveBookmarkController, () => {
	test("should forward its input to the use case", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };

		await createRemoveBookmarkController(useCase).execute({ id: "1" });
		expect(useCase.execute).toHaveBeenCalledExactlyOnceWith({ id: "1" });
	});

	test("should not leak the use case output", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue("leak") };

		await expect(
			createRemoveBookmarkController(useCase).execute({ id: "1" }),
		).resolves.toBeUndefined();
	});
});
