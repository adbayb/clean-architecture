import { Presenter } from "../../../../shared/adapters";
import type { GetProductsOutputData } from "../use-cases/get-products-use-case";
import type { GetProductsViewModel } from "./get-products-view-model";

type GetProductOutputData = Extract<
	GetProductsOutputData,
	{ type: "success" }
>["payload"]["products"][number];

export class GetProductsPresenter extends Presenter<GetProductsOutputData, GetProductsViewModel> {
	public display(input: GetProductsOutputData) {
		if (input.type === "failure") {
			this.onViewModelChange({ payload: String(input.payload), type: "failure" });

			return;
		}

		const { failures, isLoading, products } = input.payload;

		this.onViewModelChange({
			payload: {
				errors: failures.map(String),
				isLoading,
				products: products.map((product) => {
					return this.formatProduct(product);
				}),
			},
			type: "success",
		});
	}

	private formatProduct({ id, title, brand, price, thumbnail }: GetProductOutputData) {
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
