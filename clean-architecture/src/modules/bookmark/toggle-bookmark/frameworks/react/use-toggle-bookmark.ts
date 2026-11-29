import { useMemo, useState } from "react";
import type { Hook } from "../../../../../shared";
import { useBookmarkEntityGateway } from "../../../bookmark";
import { createToggleBookmarkController } from "../../adapters/toggle-bookmark-controller";
import type { ToggleBookmarkController } from "../../adapters/toggle-bookmark-controller";
import { createToggleBookmarkPresenter } from "../../adapters/toggle-bookmark-presenter";
import {
	initialToggleBookmarkViewModel,
	mergeToggleBookmarkViewModel,
} from "../../adapters/toggle-bookmark-view-model";
import type { ToggleBookmarkViewModel } from "../../adapters/toggle-bookmark-view-model";
import { createToggleBookmarkInteractor } from "../../use-cases/toggle-bookmark-use-case";

export const useToggleBookmark: Hook<ToggleBookmarkController, ToggleBookmarkViewModel> = () => {
	const { entityGateway } = useBookmarkEntityGateway();
	const [viewModel, setViewModel] = useState(initialToggleBookmarkViewModel);

	const presenter = useMemo(() => {
		return createToggleBookmarkPresenter((next) => {
			setViewModel((previous) => {
				return mergeToggleBookmarkViewModel(previous, next);
			});
		});
	}, []);

	const useCaseInteractor = useMemo(() => {
		return createToggleBookmarkInteractor(entityGateway, presenter);
	}, [entityGateway, presenter]);

	const controller = useMemo(() => {
		return createToggleBookmarkController(useCaseInteractor);
	}, [useCaseInteractor]);

	return useMemo(() => {
		return { controller, viewModel };
	}, [controller, viewModel]);
};
