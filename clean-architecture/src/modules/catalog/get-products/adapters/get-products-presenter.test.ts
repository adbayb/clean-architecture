import { describe, expect, test } from "vitest";
import { GetProductsPresenter } from "./get-products-presenter";
import type { GetProductsViewModel } from "./get-products-view-model";

const setUp = () => {
	let viewModel: GetProductsViewModel | undefined;

	const presenter = new GetProductsPresenter((output) => {
		viewModel = output;
	});

	return {
		getViewModel: () => {
			return viewModel;
		},
		presenter,
	};
};

describe(GetProductsPresenter, () => {
	test("should preserve identity and numeric price while formatting the view model", () => {
		const { getViewModel, presenter } = setUp();

		presenter.display({
			payload: {
				failures: [new Error("Unavailable")],
				isLoading: false,
				products: [
					{ id: "1", title: "Coffee", brand: "Acme", price: 12, thumbnail: "image" },
				],
			},
			type: "success",
		});

		expect(getViewModel()).toStrictEqual({
			payload: {
				errors: ["Error: Unavailable"],
				isLoading: false,
				products: [
					{
						id: "1",
						title: "Coffee",
						brand: "Acme",
						formattedPrice: "$12.00",
						formattedTitle: "COFFEE",
						price: 12,
						thumbnail: "image",
					},
				],
			},
			type: "success",
		});
	});

	test("should expose the loading state with the products still displayed", () => {
		const { getViewModel, presenter } = setUp();

		presenter.display({
			payload: { failures: [], isLoading: true, products: [] },
			type: "success",
		});

		expect(getViewModel()).toStrictEqual({
			payload: { errors: [], isLoading: true, products: [] },
			type: "success",
		});
	});

	test("should present a failed output as a failed view model", () => {
		const { getViewModel, presenter } = setUp();

		presenter.display({ payload: new Error("Down"), type: "failure" });
		expect(getViewModel()).toStrictEqual({ payload: "Error: Down", type: "failure" });
	});
});
