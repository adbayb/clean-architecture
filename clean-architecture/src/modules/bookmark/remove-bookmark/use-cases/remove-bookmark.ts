import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities";

export const createRemoveBookmarkInteractor = (
	gateway: Pick<BookmarkEntityGatewayBoundary, "remove">,
	presenter: { display: (productId: string) => void },
) => {
	return {
		execute(productId: string) {
			removeBookmark(gateway, productId);
			presenter.display(productId);
		},
	};
};

export const removeBookmark = (
	gateway: Pick<BookmarkEntityGatewayBoundary, "remove">,
	productId: string,
) => {
	gateway.remove(productId);
};
