import type { AnyInput, Entity, Mapper, Result } from "../entities";

export type DataSourceBoundary<DataSourceDto = unknown> = {
	create: (payload: Partial<DataSourceDto>) => Promise<Result<DataSourceDto>>;
	delete: (id: number | string) => Promise<Result<boolean>>;
	read: (id: number | string) => Promise<Result<DataSourceDto>>;
	readMany: () => Promise<Result<DataSourceDto[]>>;
	/** Only observable data sources, those that can notify their changes, provide it. */
	subscribe?: (listener: () => void) => () => void;
	toDto: Mapper<AnyInput, DataSourceDto>;
};

type DataSourceDtoOf<DataSource> = DataSource extends DataSourceBoundary<infer Dto> ? Dto : never;

const unsubscribeNothing = () => {
	// A data source that cannot notify has no listener to remove.
};

/**
 * An entity gateway implements the gateway boundary owned by an entity slice over a data source. It
 * owns the constructor so that every gateway receives exactly its data source, and it requires
 * `toEntity` to map the DTO of this data source: subclasses implement the boundary (`implements
 * <Entity>EntityGatewayBoundary`) and declare no constructor.
 */
export abstract class EntityGateway<DataSource extends DataSourceBoundary> {
	protected readonly dataSource: DataSource;

	public constructor(dataSource: DataSource) {
		this.dataSource = dataSource;
	}

	/**
	 * Calls `listener` after each change of the data source and returns the function removing it. A
	 * data source that cannot notify never calls it, so use cases can subscribe uniformly.
	 *
	 * @param listener - The function called after each change.
	 * @returns The function removing the listener.
	 */
	public subscribe(listener: () => void) {
		return this.dataSource.subscribe?.(listener) ?? unsubscribeNothing;
	}

	public abstract toEntity(input: DataSourceDtoOf<DataSource>): Result<Entity>;
}
