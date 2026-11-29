import { useMemo, useState } from "react";
import type { Hook } from "../../../../../shared/frameworks/react";
import { useProductEntityGateway } from "../../../product";
import { createGetProductsController } from "../../adapters/get-products-controller";
import type { GetProductsController } from "../../adapters/get-products-controller";
import { createGetProductsPresenter } from "../../adapters/get-products-presenter";
import type { GetProductsViewModel } from "../../adapters/get-products-view-model";
import { createGetProductsInteractor } from "../../use-cases/get-products-use-case";

export const useGetProducts: Hook<GetProductsController, GetProductsViewModel> = () => {
	const { entityGateway } = useProductEntityGateway();
	const [viewModel, setViewModel] = useState<GetProductsViewModel>([]);

	const presenter = useMemo(() => {
		return createGetProductsPresenter(setViewModel);
	}, []);

	const useCaseInteractor = useMemo(() => {
		return createGetProductsInteractor(entityGateway, presenter);
	}, [entityGateway, presenter]);

	const controller = useMemo(() => {
		return createGetProductsController(useCaseInteractor);
	}, [useCaseInteractor]);

	return useMemo(() => {
		return { controller, viewModel };
	}, [controller, viewModel]);
};
