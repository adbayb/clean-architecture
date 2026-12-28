import { EntityGateway } from "../../../../shared/adapters";
import type { DataSourceBoundary } from "../../../../shared/adapters";
import { success } from "../../../../shared/entities";
import { BookmarkEntity } from "../entities/bookmark-entity";
import type {
	BookmarkEntityInput,
	BookmarkEntityGatewayBoundary,
} from "../entities/bookmark-entity";

export type BookmarkDataSourceBoundary = DataSourceBoundary<
	BookmarkDataSourceBoundaryDto,
	"create" | "delete" | "read" | "readMany" | "subscribe"
>;

export type BookmarkDataSourceBoundaryDto = BookmarkEntityInput;

export class BookmarkEntityGateway
	extends EntityGateway<BookmarkDataSourceBoundary, BookmarkDataSourceBoundaryDto>
	implements BookmarkEntityGatewayBoundary
{
	private readonly pending = new Map<string, Promise<void>>();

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

	public async get(id: string) {
		const result = await this.dataSource.read(id);

		if (result.type === "failure") {
			return result;
		}

		return result.payload === undefined ? success(undefined) : this.toEntity(result.payload);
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

	public async runExclusive(id: string, action: () => Promise<void>) {
		const previous = this.pending.get(id);
		let release: (() => void) | undefined;

		const pending = new Promise<void>((resolve) => {
			release = resolve;
		});

		this.pending.set(id, pending);

		try {
			await previous;
			await action();
		} finally {
			if (this.pending.get(id) === pending) {
				this.pending.delete(id);
			}

			release?.();
		}
	}

	public subscribe(listener: () => void) {
		return this.dataSource.subscribe(listener);
	}

	protected toEntity(input: BookmarkDataSourceBoundaryDto) {
		return BookmarkEntity.create(input);
	}
}
