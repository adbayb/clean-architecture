import { Presenter } from "../../../../shared/adapters";
import type { GetProductsOutputData } from "../use-cases/get-products-use-case";
import type { GetProductsViewModel } from "./get-products-view-model";

type GetProductOutputData = GetProductsOutputData[number];

export class GetProductsPresenter extends Presenter<GetProductsOutputData, GetProductsViewModel> {
	public display(input: GetProductsOutputData) {
		const viewModel: GetProductsViewModel = input.map(({ payload, type }) => {
			if (type === "failure") {
				return {
					payload: String(payload),
					type: "failure",
				};
			}

			return { payload: this.formatProduct(payload), type: "success" };
		});

		this.onViewModelChange(viewModel);
	}

	private formatProduct({
		id,
		title,
		brand,
		price,
		thumbnail,
	}: Extract<GetProductOutputData, { type: "success" }>["payload"]) {
		return {
			id,
			title,
			brand,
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
