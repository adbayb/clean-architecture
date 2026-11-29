import { useMemo, useState } from "react";
import type { Hook } from "../../../../../shared";
import { useBookmarkEntityGateway } from "../../../bookmark";
import { createAddBookmarkController } from "../../adapters/add-bookmark-controller";
import type { AddBookmarkController } from "../../adapters/add-bookmark-controller";
import { createAddBookmarkPresenter } from "../../adapters/add-bookmark-presenter";
import type { AddBookmarkViewModel } from "../../adapters/add-bookmark-view-model";
import { createAddBookmarkInteractor } from "../../use-cases/add-bookmark-use-case";

export const useAddBookmark: Hook<AddBookmarkController, AddBookmarkViewModel> = () => {
	const { entityGateway } = useBookmarkEntityGateway();

	const [viewModel, setViewModel] = useState<AddBookmarkViewModel>({
		payload: "",
		type: "success",
	});

	const presenter = useMemo(() => {
		return createAddBookmarkPresenter(setViewModel);
	}, []);

	const useCaseInteractor = useMemo(() => {
		return createAddBookmarkInteractor(entityGateway, presenter);
	}, [entityGateway, presenter]);

	const controller = useMemo(() => {
		return createAddBookmarkController(useCaseInteractor);
	}, [useCaseInteractor]);

	return useMemo(() => {
		return { controller, viewModel };
	}, [controller, viewModel]);
};
