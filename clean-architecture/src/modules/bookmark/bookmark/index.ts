export { BookmarkEntityGateway } from "./adapters/bookmark-entity-gateway";
export type { BookmarkEntity, BookmarkEntityGatewayBoundary } from "./entities/bookmark-entity";
export { InMemoryBookmarkDataSource } from "./frameworks/data-sources/in-memory-bookmark-data-source";

export {
	BookmarkEntityGatewayProvider,
	useBookmarkEntityGateway,
} from "./frameworks/react/bookmark-entity-gateway-provider";
