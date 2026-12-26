import { createDependencyInjection } from "../../../../../shared/frameworks/react";
import type { BookmarkEntityGatewayBoundary } from "../../entities/bookmark-entity";

const { DependencyInjection, useDependencyInjection } =
	createDependencyInjection<BookmarkEntityGatewayBoundary>();

export const BookmarkEntityGatewayProvider = DependencyInjection;
export const useBookmarkEntityGateway = useDependencyInjection;
