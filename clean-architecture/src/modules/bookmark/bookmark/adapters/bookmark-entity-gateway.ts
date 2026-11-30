import type { DataSourceBoundary, EntityGatewayFactory } from "../../../../shared/adapters";
import { createBookmarkEntity } from "../entities/bookmark-entity";
import type {
	BookmarkEntityFactoryInput,
	BookmarkEntityGatewayBoundary,
} from "../entities/bookmark-entity";

export type BookmarkDataSourceBoundary = DataSourceBoundary<BookmarkDataSourceBoundaryDto>;
export type BookmarkDataSourceBoundaryDto = BookmarkEntityFactoryInput;

export const createBookmarkEntityGateway: EntityGatewayFactory<
	BookmarkEntityGatewayBoundary,
	BookmarkDataSourceBoundary
> = (dataSource) => {
	return {
		async create(entity) {
			const dataSourceOutput = await dataSource.create({
				id: entity.id.value,
				title: entity.title,
			});

			if (dataSourceOutput.type === "failure") {
				return dataSourceOutput;
			}

			return this.toEntity(dataSourceOutput.payload);
		},
		async getMany() {
			const dataSourceOutput = await dataSource.readMany();

			if (dataSourceOutput.type === "failure") {
				return [dataSourceOutput];
			}

			return dataSourceOutput.payload.map((item) => {
				return this.toEntity(item);
			});
		},
		async remove(id) {
			return dataSource.delete(id);
		},
		toEntity(input) {
			return createBookmarkEntity(input);
		},
	};
};
