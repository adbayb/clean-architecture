import { describe, expect, test } from "vitest";
import { createGetProductsPresenter } from "./get-products-presenter";
import type { GetProductsViewModel } from "./get-products-view-model";

describe(createGetProductsPresenter, () => {
	test("should preserve identity and numeric price while formatting the view model", () => {
		let viewModel: GetProductsViewModel = [];

		const presenter = createGetProductsPresenter((output) => {
			viewModel = output;
		});

		presenter.display([
			{
				payload: { id: "1", title: "Coffee", brand: "Acme", price: 12, thumbnail: "image" },
				type: "success",
			},
			{ payload: new Error("Unavailable"), type: "failure" },
		]);

		expect(viewModel).toStrictEqual([
			{
				payload: {
					formattedPrice: "$12.00",
					formattedTitle: "COFFEE",
					product: {
						id: "1",
						title: "Coffee",
						brand: "Acme",
						price: 12,
						thumbnail: "image",
					},
				},
				type: "success",
			},
			{ payload: "Error: Unavailable", type: "failure" },
		]);
	});
});
