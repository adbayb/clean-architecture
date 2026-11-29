import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities";

export const createRemoveBookmarkInteractor = (
	gateway: Pick<BookmarkEntityGatewayBoundary, "remove">,
	presenter: { display: (productId: string) => void },
) => {
	return {
		execute(productId: string) {
			gateway.remove(productId);
			presenter.display(productId);
		},
	};
};
