import { describe, expect, test, vi } from "vitest";
import { GetProductsController } from "./get-products-controller";

describe(GetProductsController, () => {
	test("should execute the use case", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };

		await new GetProductsController(useCase).execute();
		expect(useCase.execute).toHaveBeenCalledExactlyOnceWith({});
	});

	test("should not leak the use case output", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue("leak") };

		await expect(new GetProductsController(useCase).execute()).resolves.toBeUndefined();
	});
});
