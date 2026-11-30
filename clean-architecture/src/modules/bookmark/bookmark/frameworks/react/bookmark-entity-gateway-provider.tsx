import { createContext, use, useEffect, useEffectEvent, useMemo } from "react";
import type { PropsWithChildren } from "react";
import { Guard } from "../../../../../shared/entities";
import { createDependencyInjection } from "../../../../../shared/frameworks/react";
import { createBookmarkEntityGateway } from "../../adapters/bookmark-entity-gateway";
import type { BookmarkEntityGatewayBoundary } from "../../entities/bookmark-entity";
import { createInMemoryBookmarkDataSource } from "../data-sources/in-memory-bookmark-data-source";

type BookmarkEntityGatewayProviderProps = PropsWithChildren;

type Subscribe = (listener: () => void) => () => void;

const { DependencyInjection, useDependencyInjection } =
	createDependencyInjection<BookmarkEntityGatewayBoundary>();

/**
 * Bookmarks are held in memory, so views need to be told when they change. The subscription is a
 * framework concern and is not part of the inner-owned gateway contract.
 */
const BookmarkChangeContext = createContext<Subscribe | undefined>(undefined);

export const BookmarkEntityGatewayProvider = ({ children }: BookmarkEntityGatewayProviderProps) => {
	const dataSource = useMemo(() => {
		return createInMemoryBookmarkDataSource();
	}, []);

	const entityGateway = useMemo(() => {
		return createBookmarkEntityGateway(dataSource);
	}, [dataSource]);

	return (
		<DependencyInjection entityGateway={entityGateway}>
			<BookmarkChangeContext value={dataSource.subscribe}>{children}</BookmarkChangeContext>
		</DependencyInjection>
	);
};

export const useBookmarkEntityGateway = useDependencyInjection;

/**
 * Runs `load` once, then again after every bookmark change, so a view stays in sync with changes
 * made by other slices without importing them.
 *
 * @param load - The function (typically a controller call) refreshing the view.
 */
export const useBookmarkChanges = (load: () => void) => {
	const guardOutput = Guard.mustBeDefinedAndNonNull(use(BookmarkChangeContext));

	if (guardOutput.type === "failure") {
		throw guardOutput.payload;
	}

	const subscribe = guardOutput.payload;
	const onChange = useEffectEvent(load);

	useEffect(() => {
		onChange();

		return subscribe(() => {
			onChange();
		});
	}, [subscribe]);
};
