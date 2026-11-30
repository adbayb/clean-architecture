import { describe, expect, test } from "vitest";
import { searchProducts } from "./search-products";

describe(searchProducts, () => {
	const products = [
		{ title: "Coffee", brand: "Acme" },
		{ title: "Tea", brand: "Garden" },
	];

	test("should match title or brand without case or surrounding whitespace", () => {
		expect(searchProducts(products, " acME ")).toStrictEqual([products[0]]);
		expect(searchProducts(products, "TEA")).toStrictEqual([products[1]]);
	});

	test("should return all products for an empty query and none for a missing match", () => {
		expect(searchProducts(products, " ")).toStrictEqual(products);
		expect(searchProducts(products, "missing")).toStrictEqual([]);
	});

	test("should search products without a brand", () => {
		const unbranded = [{ title: "Coffee", brand: undefined }];

		expect(searchProducts(unbranded, "coffee")).toStrictEqual(unbranded);
		expect(searchProducts(unbranded, "missing")).toStrictEqual([]);
	});

	test("should search the displayed uppercase title", () => {
		const matchingProducts = [{ title: "Straße", brand: undefined }];

		expect(searchProducts(matchingProducts, "strasse")).toStrictEqual(matchingProducts);
	});
});
