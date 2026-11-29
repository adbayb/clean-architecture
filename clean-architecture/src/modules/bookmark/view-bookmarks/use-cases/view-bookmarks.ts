import type { Bookmark, BookmarkEntityGatewayBoundary } from "../../bookmark/entities";

export const createViewBookmarksInteractor = (
	gateway: Pick<BookmarkEntityGatewayBoundary, "getMany">,
	presenter: { display: (bookmarks: readonly Bookmark[]) => void },
) => {
	return {
		execute() {
			presenter.display(gateway.getMany());
		},
	};
};
