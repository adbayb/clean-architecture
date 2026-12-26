import { useMemo, useState } from "react";
import type { Hook } from "../../../../../shared/frameworks/react";
import { useBookmarkEntityGateway } from "../../../bookmark";
import { ViewBookmarksController } from "../../adapters/view-bookmarks-controller";
import { ViewBookmarksPresenter } from "../../adapters/view-bookmarks-presenter";
import type { ViewBookmarksViewModel } from "../../adapters/view-bookmarks-view-model";
import { ViewBookmarksInteractor } from "../../use-cases/view-bookmarks-use-case";

export const useViewBookmarks: Hook<ViewBookmarksController, ViewBookmarksViewModel> = () => {
	const { entityGateway } = useBookmarkEntityGateway();

	const [viewModel, setViewModel] = useState<ViewBookmarksViewModel>({
		payload: { bookmarks: [], errors: [] },
		type: "success",
	});

	const presenter = useMemo(() => {
		return new ViewBookmarksPresenter(setViewModel);
	}, []);

	const useCaseInteractor = useMemo(() => {
		return new ViewBookmarksInteractor({ bookmarkEntityGateway: entityGateway }, presenter);
	}, [entityGateway, presenter]);

	const controller = useMemo(() => {
		return new ViewBookmarksController(useCaseInteractor);
	}, [useCaseInteractor]);

	return useMemo(() => {
		return { controller, viewModel };
	}, [controller, viewModel]);
};
