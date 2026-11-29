export type Bookmark = {
	readonly title: string;
	readonly productId: string;
};

export type BookmarkEntityGatewayBoundary = {
	create: (bookmark: Bookmark) => void;
	getMany: () => readonly Bookmark[];
	remove: (productId: string) => void;
};
