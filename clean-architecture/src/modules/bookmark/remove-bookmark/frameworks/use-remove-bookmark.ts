import { useMemo } from "react";
import { useBookmarkGateway } from "../../bookmark";
import { createRemoveBookmarkController } from "../adapters/remove-bookmark-controller";
import { createRemoveBookmarkPresenter } from "../adapters/remove-bookmark-presenter";
import { createRemoveBookmarkInteractor } from "../use-cases/remove-bookmark";

export const useRemoveBookmark = (onViewModelChange: (message: string) => void) => {
	const gateway = useBookmarkGateway();

	return useMemo(() => {
		const presenter = createRemoveBookmarkPresenter(onViewModelChange);

		return createRemoveBookmarkController(createRemoveBookmarkInteractor(gateway, presenter));
	}, [gateway, onViewModelChange]);
};
