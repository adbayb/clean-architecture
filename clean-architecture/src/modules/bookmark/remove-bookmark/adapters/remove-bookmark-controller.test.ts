import { describe, expect, test, vi } from "vitest";
import { createRemoveBookmarkController } from "./remove-bookmark-controller";

describe(createRemoveBookmarkController, () => {
	test("should forward its input to the use case", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };

		await createRemoveBookmarkController(useCase).execute({ id: "1" });
		expect(useCase.execute).toHaveBeenCalledExactlyOnceWith({ id: "1" });
	});
});
