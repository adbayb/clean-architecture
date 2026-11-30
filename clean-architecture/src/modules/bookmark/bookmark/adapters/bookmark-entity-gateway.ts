import type { DataSourceBoundary } from "../../../../shared/adapters";
import { BookmarkEntity } from "../entities/bookmark-entity";
import type {
	BookmarkEntityFactoryInput,
	BookmarkEntityGatewayBoundary,
} from "../entities/bookmark-entity";

export type BookmarkDataSourceBoundary = DataSourceBoundary<BookmarkDataSourceBoundaryDto>;
export type BookmarkDataSourceBoundaryDto = BookmarkEntityFactoryInput;

export class BookmarkEntityGateway implements BookmarkEntityGatewayBoundary {
	private readonly dataSource: BookmarkDataSourceBoundary;

	public constructor(dataSource: BookmarkDataSourceBoundary) {
		this.dataSource = dataSource;
	}

	public async create(entity: BookmarkEntity) {
		const dataSourceOutput = await this.dataSource.create({
			id: entity.id.value,
			title: entity.title,
		});

		if (dataSourceOutput.type === "failure") {
			return dataSourceOutput;
		}

		return this.toEntity(dataSourceOutput.payload);
	}

	public async getMany() {
		const dataSourceOutput = await this.dataSource.readMany();

		if (dataSourceOutput.type === "failure") {
			return [dataSourceOutput];
		}

		return dataSourceOutput.payload.map((item) => {
			return this.toEntity(item);
		});
	}

	public async remove(id: string) {
		return this.dataSource.delete(id);
	}

	public toEntity(input: BookmarkEntityFactoryInput) {
		return BookmarkEntity.create(input);
	}
}
