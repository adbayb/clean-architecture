import { useMemo } from "react";
import { useBookmarkGateway } from "../../bookmark";
import { createAddBookmarkController } from "../adapters/add-bookmark-controller";
import { createAddBookmarkPresenter } from "../adapters/add-bookmark-presenter";
import { createAddBookmarkInteractor } from "../use-cases/add-bookmark";

export const useAddBookmark = (onViewModelChange: (message: string) => void) => {
	const gateway = useBookmarkGateway();

	return useMemo(() => {
		const presenter = createAddBookmarkPresenter(onViewModelChange);

		return createAddBookmarkController(createAddBookmarkInteractor(gateway, presenter));
	}, [gateway, onViewModelChange]);
};
