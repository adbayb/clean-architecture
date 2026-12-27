import { describe, expect, test } from "vitest";
import { DomainError } from "../../../../shared/entities";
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
	test("should format using the product currency", () => {
		const { getViewModel, presenter } = setUp();

		presenter.display({
			payload: {
				failures: [],
				products: [
					{
						id: "1",
						title: "Coffee",
						brand: "Acme",
						currency: "EUR",
						price: 12,
						thumbnail: "image",
					},
				],
				status: "settled",
			},
			type: "success",
		});

		expect(getViewModel()).toMatchObject({
			payload: { products: [{ formattedPrice: "€12.00" }] },
			type: "success",
		});
	});

	test("should preserve identity and numeric price while formatting the view model", () => {
		const { getViewModel, presenter } = setUp();

		presenter.display({
			payload: {
				failures: [
					new DomainError("unavailable", "First"),
					new DomainError("unavailable", "Second"),
				],
				products: [
					{
						id: "1",
						title: "Coffee",
						brand: "Acme",
						currency: "USD",
						price: 12,
						thumbnail: "image",
					},
				],
				status: "settled",
			},
			type: "success",
		});

		expect(getViewModel()).toStrictEqual({
			payload: {
				errors: ["The service is unavailable. Please try again later."],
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

	test("should start loading without products", () => {
		const { getViewModel, presenter } = setUp();

		presenter.display({ payload: { status: "pending" }, type: "success" });

		expect(getViewModel()).toStrictEqual({
			payload: { errors: [], isLoading: true, products: [] },
			type: "success",
		});
	});

	test("should keep the settled products displayed while the next request is pending", () => {
		const { getViewModel, presenter } = setUp();

		presenter.display({
			payload: {
				failures: [],
				products: [
					{
						id: "1",
						title: "Coffee",
						brand: "Acme",
						currency: "USD",
						price: 12,
						thumbnail: "image",
					},
				],
				status: "settled",
			},
			type: "success",
		});

		presenter.display({ payload: { status: "pending" }, type: "success" });

		expect(getViewModel()).toMatchObject({
			payload: { errors: [], isLoading: true, products: [{ id: "1" }] },
			type: "success",
		});
	});

	test("should present a failed output as a failed view model", () => {
		const { getViewModel, presenter } = setUp();

		presenter.display({ payload: new DomainError("unavailable", "Down"), type: "failure" });

		expect(getViewModel()).toStrictEqual({
			payload: "The service is unavailable. Please try again later.",
			type: "failure",
		});
	});
});
