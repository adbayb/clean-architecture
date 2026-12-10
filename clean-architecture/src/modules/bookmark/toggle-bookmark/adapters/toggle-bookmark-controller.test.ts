import { describe, expect, test, vi } from "vitest";
import { ToggleBookmarkController } from "./toggle-bookmark-controller";

const input = { id: "1", title: "Coffee", intent: "toggle" } as const;

describe(ToggleBookmarkController, () => {
	test("should forward its input to the use case", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };

		await new ToggleBookmarkController(useCase).execute(input);
		expect(useCase.execute).toHaveBeenCalledExactlyOnceWith(input);
	});

	test("should not leak the use case output", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue("leak") };

		await expect(new ToggleBookmarkController(useCase).execute(input)).resolves.toBeUndefined();
	});
});
