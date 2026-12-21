import { useMemo } from "react";
import type { PropsWithChildren } from "react";
import { createDependencyInjection } from "../../../../../shared/frameworks/react";
import { BookmarkEntityGateway } from "../../adapters/bookmark-entity-gateway";
import type { BookmarkEntityGatewayBoundary } from "../../entities/bookmark-entity";
import { InMemoryBookmarkDataSource } from "../data-sources/in-memory-bookmark-data-source";

type BookmarkEntityGatewayProviderProps = PropsWithChildren;

const { DependencyInjection, useDependencyInjection } =
	createDependencyInjection<BookmarkEntityGatewayBoundary>();

export const BookmarkEntityGatewayProvider = ({ children }: BookmarkEntityGatewayProviderProps) => {
	const entityGateway = useMemo(() => {
		return new BookmarkEntityGateway(new InMemoryBookmarkDataSource());
	}, []);

	return <DependencyInjection entityGateway={entityGateway}>{children}</DependencyInjection>;
};

export const useBookmarkEntityGateway = useDependencyInjection;
