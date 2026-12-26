import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { GetProductsController } from "./get-products-controller";

describe(GetProductsController, () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	test("should execute the use case immediately on the first call", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };
		const input = { query: "coffee", sort: "ascending" } as const;
		const result = new GetProductsController(useCase).execute(input);

		await vi.advanceTimersByTimeAsync(0);
		await result;
		expect(useCase.execute).toHaveBeenCalledExactlyOnceWith(input);
	});

	test("should only execute the latest query once the user stops typing", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };
		const controller = new GetProductsController(useCase);
		const initial = controller.execute({ query: "", sort: "default" });

		await vi.advanceTimersByTimeAsync(0);
		await initial;

		const calls = [
			controller.execute({ query: "c", sort: "default" }),
			controller.execute({ query: "co", sort: "default" }),
			controller.execute({ query: "cof", sort: "default" }),
		];

		await vi.advanceTimersByTimeAsync(300);
		await Promise.all(calls);
		expect(useCase.execute).toHaveBeenCalledTimes(2);
		expect(useCase.execute).toHaveBeenLastCalledWith({ query: "cof", sort: "default" });
	});

	test("should execute a sort change without waiting", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue(undefined) };
		const controller = new GetProductsController(useCase);
		const first = controller.execute({ query: "tea", sort: "default" });

		await vi.advanceTimersByTimeAsync(0);
		await first;

		const second = controller.execute({ query: "tea", sort: "ascending" });

		await vi.advanceTimersByTimeAsync(0);
		await second;
		expect(useCase.execute).toHaveBeenLastCalledWith({ query: "tea", sort: "ascending" });
	});

	test("should not leak the use case output", async () => {
		const useCase = { execute: vi.fn().mockResolvedValue("leak") };
		const result = new GetProductsController(useCase).execute({ query: "", sort: "default" });

		await vi.advanceTimersByTimeAsync(0);
		await expect(result).resolves.toBeUndefined();
	});

	test("should drop the pending query and release the use case on dispose", async () => {
		const useCase = { dispose: vi.fn(), execute: vi.fn().mockResolvedValue(undefined) };
		const controller = new GetProductsController(useCase);
		const initial = controller.execute({ query: "", sort: "default" });

		await vi.advanceTimersByTimeAsync(0);
		await initial;

		const pending = controller.execute({ query: "tea", sort: "default" });

		controller.dispose();
		await vi.advanceTimersByTimeAsync(300);
		await pending;
		expect(useCase.execute).toHaveBeenCalledExactlyOnceWith({ query: "", sort: "default" });
		expect(useCase.dispose).toHaveBeenCalledExactlyOnceWith();
	});
});
