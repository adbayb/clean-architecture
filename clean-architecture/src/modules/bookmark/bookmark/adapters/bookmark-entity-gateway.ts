import { EntityGateway } from "../../../../shared/adapters";
import type { DataSourceBoundary } from "../../../../shared/adapters";
import { BookmarkEntity } from "../entities/bookmark-entity";
import type {
	BookmarkEntityInput,
	BookmarkEntityGatewayBoundary,
} from "../entities/bookmark-entity";

export type BookmarkDataSourceBoundary = DataSourceBoundary<
	BookmarkDataSourceBoundaryDto,
	"create" | "delete" | "readMany" | "subscribe"
>;

export type BookmarkDataSourceBoundaryDto = BookmarkEntityInput;

export class BookmarkEntityGateway
	extends EntityGateway<BookmarkDataSourceBoundary, BookmarkDataSourceBoundaryDto>
	implements BookmarkEntityGatewayBoundary
{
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
		const results = await this.dataSource.readMany();

		return results.map((result) => {
			return result.type === "failure" ? result : this.toEntity(result.payload);
		});
	}

	public async remove(id: string) {
		return this.dataSource.delete(id);
	}

	public subscribe(listener: () => void) {
		return this.dataSource.subscribe(listener);
	}

	protected toEntity(input: BookmarkDataSourceBoundaryDto) {
		return BookmarkEntity.create(input);
	}
}
