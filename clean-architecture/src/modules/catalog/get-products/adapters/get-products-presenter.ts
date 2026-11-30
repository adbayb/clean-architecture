import type { Presenter, PresenterFactory } from "../../../../shared/adapters";
import type { GetProductsOutputData } from "../use-cases/get-products-use-case";
import type { GetProductsViewModel } from "./get-products-view-model";

export type GetProductsPresenter = Presenter<GetProductsOutputData>;

export const createGetProductsPresenter: PresenterFactory<
	GetProductsPresenter,
	GetProductsOutputData,
	GetProductsViewModel
> = (onViewModelChange) => {
	return {
		display(input) {
			const viewModel: GetProductsViewModel = input.map(({ payload, type }) => {
				if (type === "failure") {
					return {
						payload: String(payload),
						type: "failure",
					};
				}

				return { payload: formatProduct(payload), type: "success" };
			});

			onViewModelChange(viewModel);
		},
	};
};

type GetProductOutputData = GetProductsOutputData[number];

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
