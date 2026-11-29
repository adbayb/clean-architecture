import { describe, expect, test, vi } from "vitest";
import { createGetProductsController } from "./get-products-controller";

describe(createGetProductsController, () => {
	test("should execute the use case", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };

		await createGetProductsController(useCase).execute({});
		expect(useCase.execute).toHaveBeenCalledExactlyOnceWith({});
	});

	test("should not leak the use case output", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue("leak") };

		await expect(createGetProductsController(useCase).execute({})).resolves.toBeUndefined();
	});
});
