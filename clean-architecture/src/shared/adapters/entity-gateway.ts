import type { AnyRecord, Entity, Result } from "../entities";

/**
 * The contract of a data source, limited to the operations its entity gateway calls: a read-only
 * source implements neither `create` nor `delete`, and only observable ones provide `subscribe`.
 */
export type DataSourceBoundary<
	DataSourceDto,
	Operation extends keyof DataSourceOperations<DataSourceDto>,
> = Pick<DataSourceOperations<DataSourceDto>, Operation>;

type DataSourceOperations<DataSourceDto> = {
	create: (payload: DataSourceDto) => Promise<Result<DataSourceDto>>;
	delete: (id: string) => Promise<Result<boolean>>;
	read: (id: string) => Promise<Result<DataSourceDto | undefined>>;
	/** Each item has its own result, so one unreadable item does not hide the others. */
	readMany: () => Promise<Result<DataSourceDto>[]>;
	/** Calls `listener` after each change and returns the function removing it. */
	subscribe: (listener: () => void) => () => void;
};

/**
 * An entity gateway implements the gateway boundary owned by an entity slice over a data source. It
 * owns the constructor so that every gateway receives exactly its data source, and it requires
 * `toEntity` to map the DTO of this data source: subclasses implement the boundary (`implements
 * <Entity>EntityGatewayBoundary`) and declare no constructor.
 */
export abstract class EntityGateway<DataSource extends AnyRecord, DataSourceDto> {
	protected readonly dataSource: DataSource;

	public constructor(dataSource: DataSource) {
		this.dataSource = dataSource;
	}

	protected abstract toEntity(input: DataSourceDto): Result<Entity>;
}
