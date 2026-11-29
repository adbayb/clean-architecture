export { createBookmarkEntityGateway } from "./adapters/bookmark-entity-gateway";
export type { BookmarkEntity, BookmarkEntityGatewayBoundary } from "./entities";

export {
	BookmarkEntityGatewayProvider,
	useBookmarkChangeSubscription,
	useBookmarkEntityGateway,
} from "./frameworks/bookmark-entity-gateway-provider";
