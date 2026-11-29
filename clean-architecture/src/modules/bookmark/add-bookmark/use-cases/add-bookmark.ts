import type { Bookmark, BookmarkEntityGatewayBoundary } from "../../bookmark/entities";

export const createAddBookmarkInteractor = (
	gateway: Pick<BookmarkEntityGatewayBoundary, "create">,
	presenter: { display: (bookmark: Bookmark) => void },
) => {
	return {
		execute(bookmark: Bookmark) {
			addBookmark(gateway, bookmark);
			presenter.display(bookmark);
		},
	};
};

export const addBookmark = (
	gateway: Pick<BookmarkEntityGatewayBoundary, "create">,
	bookmark: Bookmark,
) => {
	gateway.create(bookmark);
};
