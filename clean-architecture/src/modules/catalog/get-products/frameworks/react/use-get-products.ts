import { useMemo, useState } from "react";
import type { Hook } from "../../../../../shared/frameworks/react";
import { useProductEntityGateway } from "../../../product/frameworks/react";
import { GetProductsController } from "../../adapters/get-products-controller";
import { GetProductsPresenter } from "../../adapters/get-products-presenter";
import type { GetProductsViewModel } from "../../adapters/get-products-view-model";
import { GetProductsInteractor } from "../../use-cases/get-products-use-case";

export const useGetProducts: Hook<GetProductsController, GetProductsViewModel> = () => {
	const { entityGateway } = useProductEntityGateway();

	const [viewModel, setViewModel] = useState<GetProductsViewModel>({
		payload: { errors: [], isLoading: true, products: [] },
		type: "success",
	});

	const presenter = useMemo(() => {
		return new GetProductsPresenter(setViewModel);
	}, []);

	const useCaseInteractor = useMemo(() => {
		return new GetProductsInteractor({ productEntityGateway: entityGateway }, presenter);
	}, [entityGateway, presenter]);

	const controller = useMemo(() => {
		return new GetProductsController(useCaseInteractor);
	}, [useCaseInteractor]);

	return useMemo(() => {
		return { controller, viewModel };
	}, [controller, viewModel]);
};
