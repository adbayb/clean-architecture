import { describe, expect, test } from "vitest";
import { sortProductsByPrice } from "./sort-products";

describe(sortProductsByPrice, () => {
	test("should sort by numeric price in either direction without mutating the input", () => {
		const products = [{ price: 20 }, { price: 3 }, { price: 100 }];

		expect(sortProductsByPrice(products, "ascending")).toStrictEqual([
			{ price: 3 },
			{ price: 20 },
			{ price: 100 },
		]);

		expect(sortProductsByPrice(products, "descending")).toStrictEqual([
			{ price: 100 },
			{ price: 20 },
			{ price: 3 },
		]);

		expect(products).toStrictEqual([{ price: 20 }, { price: 3 }, { price: 100 }]);
	});
});
