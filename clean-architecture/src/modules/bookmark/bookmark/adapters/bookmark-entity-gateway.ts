import type { Bookmark, BookmarkEntityGatewayBoundary } from "../entities";

export type BookmarkDataSourceBoundary = {
	create: (bookmark: Bookmark) => void;
	readMany: () => readonly Bookmark[];
	remove: (productId: string) => void;
	subscribe: (listener: () => void) => () => void;
};

type BookmarkEntityGateway = BookmarkEntityGatewayBoundary & {
	subscribe: (listener: () => void) => () => void;
};

export const createBookmarkEntityGateway = (
	dataSource: BookmarkDataSourceBoundary,
): BookmarkEntityGateway => {
	return {
		create(bookmark) {
			dataSource.create(bookmark);
		},
		getMany() {
			return dataSource.readMany();
		},
		remove(productId) {
			dataSource.remove(productId);
		},
		subscribe(listener) {
			return dataSource.subscribe(listener);
		},
	};
};
