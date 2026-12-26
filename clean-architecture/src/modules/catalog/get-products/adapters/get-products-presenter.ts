import { Presenter } from "../../../../shared/adapters";
import type { GetProductsOutputData } from "../use-cases/get-products-use-case";
import type { GetProductsViewModel } from "./get-products-view-model";

type SettledPayload = Extract<
	Extract<GetProductsOutputData, { type: "success" }>["payload"],
	{ status: "settled" }
>;

type SuccessViewModel = Extract<GetProductsViewModel, { type: "success" }>["payload"];

export class GetProductsPresenter extends Presenter<GetProductsOutputData, GetProductsViewModel> {
	/* What was last settled: it stays displayed while the next request is pending. */
	private settled: Omit<SuccessViewModel, "isLoading"> = { errors: [], products: [] };

	public display(input: GetProductsOutputData) {
		if (input.type === "failure") {
			this.onViewModelChange({ payload: this.formatFailure(input.payload), type: "failure" });

			return;
		}

		const { payload } = input;

		if (payload.status === "settled") {
			this.settled = {
				errors: this.formatFailures(payload.failures),
				products: payload.products.map((product) => {
					return this.formatProduct(product);
				}),
			};
		}

		this.onViewModelChange({
			payload: { ...this.settled, isLoading: payload.status === "pending" },
			type: "success",
		});
	}

	private formatProduct({
		id,
		title,
		brand,
		price,
		thumbnail,
	}: SettledPayload["products"][number]) {
		return {
			id,
			title,
			brand,
			// Every catalog price is in US dollars: a second currency would belong to the price value object.
			formattedPrice: new Intl.NumberFormat("en-US", {
				currency: "USD",
				style: "currency",
			}).format(price),
			formattedTitle: title.toLocaleUpperCase(),
			price,
			thumbnail,
		};
	}
}
