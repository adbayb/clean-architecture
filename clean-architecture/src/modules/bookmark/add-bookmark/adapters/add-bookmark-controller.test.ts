import { describe, expect, test, vi } from "vitest";
import { createAddBookmarkController } from "./add-bookmark-controller";

describe(createAddBookmarkController, () => {
	test("should forward its input to the use case", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };

		await createAddBookmarkController(useCase).execute({ id: "1", title: "Coffee" });
		expect(useCase.execute).toHaveBeenCalledExactlyOnceWith({ id: "1", title: "Coffee" });
	});

	test("should not leak the use case output", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue("leak") };

		await expect(
			createAddBookmarkController(useCase).execute({ id: "1", title: "Coffee" }),
		).resolves.toBeUndefined();
	});
});
