import type { Bookmark } from "../../bookmark/entities";

export const createAddBookmarkController = (useCase: { execute: (bookmark: Bookmark) => void }) => {
	return {
		execute(bookmark: Bookmark) {
			useCase.execute(bookmark);
		},
	};
};
