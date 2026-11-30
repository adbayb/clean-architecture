import { useMemo, useState } from "react";
import type { Hook } from "../../../../../shared/frameworks/react";
import { useBookmarkEntityGateway } from "../../../bookmark";
import { createToggleBookmarkController } from "../../adapters/toggle-bookmark-controller";
import type { ToggleBookmarkController } from "../../adapters/toggle-bookmark-controller";
import { createToggleBookmarkPresenter } from "../../adapters/toggle-bookmark-presenter";
import type { ToggleBookmarkViewModel } from "../../adapters/toggle-bookmark-view-model";
import { createToggleBookmarkInteractor } from "../../use-cases/toggle-bookmark-use-case";

export const useToggleBookmark: Hook<ToggleBookmarkController, ToggleBookmarkViewModel> = () => {
	const { entityGateway } = useBookmarkEntityGateway();

	const [viewModel, setViewModel] = useState<ToggleBookmarkViewModel>({
		payload: { isBookmarked: false, message: "" },
		type: "success",
	});

	const presenter = useMemo(() => {
		return createToggleBookmarkPresenter(setViewModel);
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
