import { afterEach, describe, expect, test, vi } from "vitest";
import { success } from "../../../../../shared/entities";
import { DummyJsonProductDataSource } from "./dummy-json-product-data-source";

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

describe(DummyJsonProductDataSource, () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test("should map DummyJSON products to data transfer objects", async () => {
		const fetchMock = vi.fn().mockResolvedValue({
			json: vi.fn().mockResolvedValue({ products: [product] }),
			ok: true,
		});

		vi.stubGlobal("fetch", fetchMock);

		const result = await new DummyJsonProductDataSource().readMany();

		expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
			"https://dummyjson.com/products/?limit=0",
			expect.objectContaining({ method: "GET" }),
		);

		expect(result).toStrictEqual([
			success({
				id: "1",
				title: "Coffee",
				brand: undefined,
				category: "drinks",
				createdAt: "2024-01-01T00:00:00.000Z",
				currency: "USD",
				price: 12,
				thumbnail: "image",
			}),
		]);
	});

	test("should keep valid products next to a malformed one", async () => {
		const products = [{ id: 2 }, "product", { ...product, meta: undefined }, product];

		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({ json: vi.fn().mockResolvedValue({ products }), ok: true }),
		);

		const results = await new DummyJsonProductDataSource().readMany();

		expect(
			results.map(({ type }) => {
				return type;
			}),
		).toStrictEqual(["failure", "failure", "failure", "success"]);
	});

	test.each(["products", [], { products: "none" }])(
		"should return a failure for the unexpected payload %j",
		async (payload) => {
			vi.stubGlobal(
				"fetch",
				vi.fn().mockResolvedValue({ json: vi.fn().mockResolvedValue(payload), ok: true }),
			);

			await expect(new DummyJsonProductDataSource().readMany()).resolves.toMatchObject([
				{ payload: { code: "unavailable" }, type: "failure" },
			]);
		},
	);

	test("should return a failure for a non-successful response", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({ ok: false, status: 500, statusText: "Server Error" }),
		);

		const result = await new DummyJsonProductDataSource().readMany();

		expect(result).toMatchObject([{ payload: { code: "unavailable" }, type: "failure" }]);
	});
});
