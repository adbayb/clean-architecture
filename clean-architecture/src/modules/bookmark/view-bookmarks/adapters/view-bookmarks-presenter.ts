import type { Bookmark } from "../../bookmark/entities";

export const createViewBookmarksPresenter = (
	onViewModelChange: (bookmarks: readonly Bookmark[]) => void,
) => {
	let previousBookmarks: readonly Bookmark[] | undefined;
	let viewModel: readonly Bookmark[] = [];

	return {
		display(bookmarks: readonly Bookmark[]) {
			if (bookmarks !== previousBookmarks) {
				previousBookmarks = bookmarks;

				viewModel = bookmarks.map(({ title, productId }) => {
					return { title, productId };
				});
			}

			onViewModelChange(viewModel);
		},
	};
};
