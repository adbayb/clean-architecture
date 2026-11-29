import type { Bookmark } from "../../bookmark/entities";

export const createAddBookmarkPresenter = (onViewModelChange: (message: string) => void) => {
	return {
		display(bookmark: Bookmark) {
			onViewModelChange(`Bookmarked ${bookmark.title}.`);
		},
	};
};
