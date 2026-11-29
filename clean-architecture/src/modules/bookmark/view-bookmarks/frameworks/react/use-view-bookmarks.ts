import { useEffect, useMemo, useState } from "react";
import type { Hook } from "../../../../../shared";
import { useBookmarkChangeSubscription, useBookmarkEntityGateway } from "../../../bookmark";
import { createViewBookmarksController } from "../../adapters/view-bookmarks-controller";
import type { ViewBookmarksController } from "../../adapters/view-bookmarks-controller";
import { createViewBookmarksPresenter } from "../../adapters/view-bookmarks-presenter";
import type { ViewBookmarksViewModel } from "../../adapters/view-bookmarks-view-model";
import { createViewBookmarksInteractor } from "../../use-cases/view-bookmarks-use-case";

// Loads the bookmarks, then reloads them each time they change.
export const useViewBookmarks: Hook<ViewBookmarksController, ViewBookmarksViewModel> = () => {
	const { entityGateway } = useBookmarkEntityGateway();
	const subscribe = useBookmarkChangeSubscription();
	const [viewModel, setViewModel] = useState<ViewBookmarksViewModel>([]);

	const presenter = useMemo(() => {
		return createViewBookmarksPresenter(setViewModel);
	}, []);

	const useCaseInteractor = useMemo(() => {
		return createViewBookmarksInteractor(entityGateway, presenter);
	}, [entityGateway, presenter]);

	const controller = useMemo(() => {
		return createViewBookmarksController(useCaseInteractor);
	}, [useCaseInteractor]);

	useEffect(() => {
		const load = () => {
			void controller.execute({});
		};

		load();

		return subscribe(load);
	}, [controller, subscribe]);

	return useMemo(() => {
		return { controller, viewModel };
	}, [controller, viewModel]);
};
