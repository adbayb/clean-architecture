import type { Result } from "@open-vanilla/result";
import type { AnyInput, Mapper } from "../entities";

export type DataSourceBoundary<DataSourceDto = unknown> = {
	create: (payload: Partial<DataSourceDto>) => Promise<Result<DataSourceDto>>;
	delete: (id: number | string) => Promise<Result<boolean>>;
	read: (id: number | string) => Promise<Result<DataSourceDto>>;
	readMany: () => Promise<Result<DataSourceDto[]>>;
	toDto: Mapper<AnyInput, DataSourceDto>;
};
