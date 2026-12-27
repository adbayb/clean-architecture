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
			const messages = payload.failures.map((error) => {
				return this.formatFailure(error);
			});

			this.settled = {
				// Several failures can share one message, which is worth displaying once.
				errors: [...new Set(messages)],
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
		currency,
		price,
		thumbnail,
	}: SettledPayload["products"][number]) {
		return {
			id,
			title,
			brand,
			formattedPrice: new Intl.NumberFormat("en-US", {
				currency,
				style: "currency",
			}).format(price),
			formattedTitle: title.toLocaleUpperCase(),
			price,
			thumbnail,
		};
	}
}
