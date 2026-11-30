import { describe, expect, test, vi } from "vitest";
import { createToggleBookmarkController } from "./toggle-bookmark-controller";

const input = { id: "1", title: "Coffee", intent: "toggle" } as const;

describe(createToggleBookmarkController, () => {
	test("should forward its input to the use case", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };

		await createToggleBookmarkController(useCase).execute(input);
		expect(useCase.execute).toHaveBeenCalledExactlyOnceWith(input);
	});

	test("should not leak the use case output", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue("leak") };

		await expect(
			createToggleBookmarkController(useCase).execute(input),
		).resolves.toBeUndefined();
	});
});
