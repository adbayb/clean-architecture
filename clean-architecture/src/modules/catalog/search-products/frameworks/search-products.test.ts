import { describe, expect, test } from "vitest";
import { searchProducts } from "./search-products";

describe(searchProducts, () => {
	test("should search unformatted product data and retain the matching product", () => {
		const products = [
			{ id: "1", title: "Coffee", brand: "Acme", price: 12 },
			{ id: "2", title: "Tea", brand: undefined, price: 5 },
		];

		expect(searchProducts(products, "acme")).toStrictEqual([products[0]]);
		expect(searchProducts(products, "missing")).toStrictEqual([]);
	});
});
