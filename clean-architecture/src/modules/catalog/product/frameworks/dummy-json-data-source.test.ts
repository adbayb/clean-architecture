import { afterEach, describe, expect, test, vi } from "vitest";
import { createProductsDummyJsonDataSource } from "./dummy-json-data-source";

const product = {
	id: 1,
	title: "Coffee",
	description: "Hot",
	category: "drinks",
	images: [],
	meta: { createdAt: "2024-01-01T00:00:00.000Z", updatedAt: "2024-01-02T00:00:00.000Z" },
	price: 12,
	stock: 3,
	tags: [],
	thumbnail: "image",
};

describe(createProductsDummyJsonDataSource, () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test("should map DummyJSON products to data transfer objects", async () => {
		const fetchMock = vi.fn().mockResolvedValue({
			json: vi.fn().mockResolvedValue({ products: [product] }),
			ok: true,
		});

		vi.stubGlobal("fetch", fetchMock);

		const result = await createProductsDummyJsonDataSource().readMany();

		expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
			"https://dummyjson.com/products/",
			expect.objectContaining({ method: "GET" }),
		);

		expect(result).toStrictEqual({
			payload: [
				{
					id: "1",
					title: "Coffee",
					brand: undefined,
					category: "drinks",
					createdAt: "2024-01-01T00:00:00.000Z",
					price: 12,
					thumbnail: "image",
				},
			],
			type: "success",
		});
	});

	test("should return a failure for a non-successful response", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({ ok: false, status: 500, statusText: "Server Error" }),
		);

		const result = await createProductsDummyJsonDataSource().readMany();

		expect(result.type).toBe("failure");
	});
});
