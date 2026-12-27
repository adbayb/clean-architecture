import { useMemo, useState } from "react";
import type { Hook } from "../../../../../shared/frameworks/react";
import { useBookmarkEntityGateway } from "../../../bookmark/frameworks/react";
import { ToggleBookmarkController } from "../../adapters/toggle-bookmark-controller";
import { ToggleBookmarkPresenter } from "../../adapters/toggle-bookmark-presenter";
import type { ToggleBookmarkViewModel } from "../../adapters/toggle-bookmark-view-model";
import { ToggleBookmarkInteractor } from "../../use-cases/toggle-bookmark-use-case";

export const useToggleBookmark: Hook<ToggleBookmarkController, ToggleBookmarkViewModel> = () => {
	const { entityGateway } = useBookmarkEntityGateway();

	const [viewModel, setViewModel] = useState<ToggleBookmarkViewModel>({
		payload: { isBookmarked: false, message: "" },
		type: "success",
	});

	const presenter = useMemo(() => {
		return new ToggleBookmarkPresenter(setViewModel);
	}, []);

	const useCaseInteractor = useMemo(() => {
		return new ToggleBookmarkInteractor({ bookmarkEntityGateway: entityGateway }, presenter);
	}, [entityGateway, presenter]);

	const controller = useMemo(() => {
		return new ToggleBookmarkController(useCaseInteractor);
	}, [useCaseInteractor]);

	return useMemo(() => {
		return { controller, viewModel };
	}, [controller, viewModel]);
};
