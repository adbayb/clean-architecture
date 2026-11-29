import { createContext, use, useMemo } from "react";
import type { PropsWithChildren } from "react";
import { createBookmarkEntityGateway } from "../adapters/bookmark-entity-gateway";
import { createInMemoryBookmarkDataSource } from "./in-memory-bookmark-data-source";

const BookmarkContext = createContext<ReturnType<typeof createBookmarkEntityGateway> | undefined>(
	undefined,
);

export const BookmarkProvider = ({ children }: PropsWithChildren) => {
	const gateway = useMemo(() => {
		return createBookmarkEntityGateway(createInMemoryBookmarkDataSource());
	}, []);

	return <BookmarkContext value={gateway}>{children}</BookmarkContext>;
};

export const useBookmarkGateway = () => {
	const gateway = use(BookmarkContext);

	if (!gateway) {
		throw new Error("Bookmarks must be used within a BookmarkProvider.");
	}

	return gateway;
};
