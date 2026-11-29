import { useMemo, useState } from "react";
import type { Hook } from "../../../../../shared";
import { useBookmarkEntityGateway } from "../../../bookmark";
import { createRemoveBookmarkController } from "../../adapters/remove-bookmark-controller";
import type { RemoveBookmarkController } from "../../adapters/remove-bookmark-controller";
import { createRemoveBookmarkPresenter } from "../../adapters/remove-bookmark-presenter";
import type { RemoveBookmarkViewModel } from "../../adapters/remove-bookmark-view-model";
import { createRemoveBookmarkInteractor } from "../../use-cases/remove-bookmark-use-case";

export const useRemoveBookmark: Hook<RemoveBookmarkController, RemoveBookmarkViewModel> = () => {
	const { entityGateway } = useBookmarkEntityGateway();

	const [viewModel, setViewModel] = useState<RemoveBookmarkViewModel>({
		payload: "",
		type: "success",
	});

	const presenter = useMemo(() => {
		return createRemoveBookmarkPresenter(setViewModel);
	}, []);

	const useCaseInteractor = useMemo(() => {
		return createRemoveBookmarkInteractor(entityGateway, presenter);
	}, [entityGateway, presenter]);

	const controller = useMemo(() => {
		return createRemoveBookmarkController(useCaseInteractor);
	}, [useCaseInteractor]);

	return useMemo(() => {
		return { controller, viewModel };
	}, [controller, viewModel]);
};
