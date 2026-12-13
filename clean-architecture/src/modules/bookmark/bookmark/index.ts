export type { BookmarkEntity, BookmarkEntityGatewayBoundary } from "./entities/bookmark-entity";

export {
	BookmarkEntityGatewayProvider,
	useBookmarkChanges,
	useBookmarkEntityGateway,
} from "./frameworks/react/bookmark-entity-gateway-provider";
