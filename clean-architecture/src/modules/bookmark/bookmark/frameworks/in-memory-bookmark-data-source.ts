import type { BookmarkDataSourceBoundary } from "../adapters/bookmark-entity-gateway";
import type { Bookmark } from "../entities";

export const createInMemoryBookmarkDataSource = (): BookmarkDataSourceBoundary => {
	let bookmarks: readonly Bookmark[] = [];
	const listeners = new Set<() => void>();

	const notify = () => {
		listeners.forEach((listener) => {
			listener();
		});
	};

	return {
		create(bookmark) {
			if (
				bookmarks.some((current) => {
					return current.productId === bookmark.productId;
				})
			) {
				return;
			}

			bookmarks = [...bookmarks, bookmark];
			notify();
		},
		readMany() {
			return bookmarks;
		},
		remove(productId) {
			const remaining = bookmarks.filter((bookmark) => {
				return bookmark.productId !== productId;
			});

			if (remaining.length === bookmarks.length) {
				return;
			}

			bookmarks = remaining;
			notify();
		},
		subscribe(listener) {
			listeners.add(listener);

			return () => {
				listeners.delete(listener);
			};
		},
	};
};
