export { createBookmarkEntityGateway } from "./adapters/bookmark-entity-gateway";
export type { BookmarkEntity, BookmarkEntityGatewayBoundary } from "./entities";

export {
	BookmarkEntityGatewayProvider,
	useBookmarkChangeSubscription,
	useBookmarkEntityGateway,
} from "./frameworks/react/bookmark-entity-gateway-provider";
