import { describe, expect, test } from "vitest";
import { sortProductsByPrice } from "./sort-products";

describe(sortProductsByPrice, () => {
	test("should sort unformatted product data in both directions", () => {
		const products = [
			{ id: "1", price: 20 },
			{ id: "2", price: 3 },
		];

		expect(sortProductsByPrice(products, "ascending")).toStrictEqual([
			products[1],
			products[0],
		]);

		expect(sortProductsByPrice(products, "descending")).toStrictEqual(products);

		expect(products).toStrictEqual([
			{ id: "1", price: 20 },
			{ id: "2", price: 3 },
		]);
	});
});
