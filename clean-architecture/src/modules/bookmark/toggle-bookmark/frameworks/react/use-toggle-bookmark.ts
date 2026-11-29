import { useEffect, useMemo, useState } from "react";
import type { Hook } from "../../../../../shared";
import { useBookmarkChangeSubscription, useBookmarkEntityGateway } from "../../../bookmark";
import { createToggleBookmarkController } from "../../adapters/toggle-bookmark-controller";
import type { ToggleBookmarkController } from "../../adapters/toggle-bookmark-controller";
import { createToggleBookmarkPresenter } from "../../adapters/toggle-bookmark-presenter";
import {
	initialToggleBookmarkViewModel,
	mergeToggleBookmarkViewModel,
} from "../../adapters/toggle-bookmark-view-model";
import type { ToggleBookmarkViewModel } from "../../adapters/toggle-bookmark-view-model";
import { createToggleBookmarkInteractor } from "../../use-cases/toggle-bookmark-use-case";

type ToggleBookmarkTarget = { readonly id: string; readonly title: string };

// Keeps the state in sync with bookmark changes made elsewhere (for example from the list).
export const useToggleBookmark = ({
	id,
	title,
}: ToggleBookmarkTarget): ReturnType<Hook<ToggleBookmarkController, ToggleBookmarkViewModel>> => {
	const { entityGateway } = useBookmarkEntityGateway();
	const subscribe = useBookmarkChangeSubscription();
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

	useEffect(() => {
		const check = () => {
			void controller.execute({ id, title, intent: "check" });
		};

		check();

		return subscribe(check);
	}, [controller, id, subscribe, title]);

	return useMemo(() => {
		return { controller, viewModel };
	}, [controller, viewModel]);
};
