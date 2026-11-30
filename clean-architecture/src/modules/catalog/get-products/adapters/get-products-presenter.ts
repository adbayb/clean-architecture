import type { Presenter } from "../../../../shared/adapters";
import type { GetProductsOutputData } from "../use-cases/get-products-use-case";
import type { GetProductsViewModel } from "./get-products-view-model";

type GetProductOutputData = GetProductsOutputData[number];

export class GetProductsPresenter implements Presenter<GetProductsOutputData> {
	private readonly onViewModelChange: (input: GetProductsViewModel) => void;

	public constructor(onViewModelChange: (input: GetProductsViewModel) => void) {
		this.onViewModelChange = onViewModelChange;
	}

	public display(input: GetProductsOutputData) {
		const viewModel: GetProductsViewModel = input.map(({ payload, type }) => {
			if (type === "failure") {
				return {
					payload: String(payload),
					type: "failure",
				};
			}

			return { payload: formatProduct(payload), type: "success" };
		});

		this.onViewModelChange(viewModel);
	}
}

const formatProduct = ({
	id,
	title,
	brand,
	price,
	thumbnail,
}: Extract<GetProductOutputData, { type: "success" }>["payload"]) => {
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
};
