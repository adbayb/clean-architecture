import type { Bookmark, BookmarkEntityGatewayBoundary } from "../../bookmark/entities";
import { createViewBookmarksController } from "../adapters/view-bookmarks-controller";
import { createViewBookmarksPresenter } from "../adapters/view-bookmarks-presenter";
import { createViewBookmarksInteractor } from "../use-cases/view-bookmarks";

export const createViewBookmarksSnapshot = (
	gateway: Pick<BookmarkEntityGatewayBoundary, "getMany">,
) => {
	let viewModel: readonly Bookmark[] | undefined;

	const presenter = createViewBookmarksPresenter((bookmarks) => {
		viewModel = bookmarks;
	});

	const controller = createViewBookmarksController(
		createViewBookmarksInteractor(gateway, presenter),
	);

	return () => {
		controller.execute();

		if (!viewModel) {
			throw new Error("View bookmarks did not produce a result.");
		}

		return viewModel;
	};
};
