import type { DataSourceBoundary } from "../../../../shared/adapters";
import { ProductEntity } from "../entities/product-entity";
import type {
	ProductEntityFactoryInput,
	ProductEntityGatewayBoundary,
} from "../entities/product-entity";

export type ProductDataSourceBoundary = DataSourceBoundary<ProductDataSourceBoundaryDto>;
export type ProductDataSourceBoundaryDto = ProductEntityFactoryInput;

export class ProductEntityGateway implements ProductEntityGatewayBoundary {
	private readonly dataSource: ProductDataSourceBoundary;

	public constructor(dataSource: ProductDataSourceBoundary) {
		this.dataSource = dataSource;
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

	public async getOne(id: string) {
		const dataSourceOutput = await this.dataSource.read(id);

		if (dataSourceOutput.type === "failure") {
			return dataSourceOutput;
		}

		return this.toEntity(dataSourceOutput.payload);
	}

	public toEntity(input: ProductEntityFactoryInput) {
		return ProductEntity.create(input);
	}
}
