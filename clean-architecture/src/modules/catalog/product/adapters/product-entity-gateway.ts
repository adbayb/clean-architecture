import { EntityGateway } from "../../../../shared/adapters";
import type { DataSourceBoundary } from "../../../../shared/adapters";
import { ProductEntity } from "../entities/product-entity";
import type { ProductEntityInput, ProductEntityGatewayBoundary } from "../entities/product-entity";

export type ProductDataSourceBoundary = DataSourceBoundary<ProductDataSourceBoundaryDto>;
export type ProductDataSourceBoundaryDto = ProductEntityInput;

export class ProductEntityGateway
	extends EntityGateway<ProductDataSourceBoundary>
	implements ProductEntityGatewayBoundary
{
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

	public toEntity(input: ProductEntityInput) {
		return ProductEntity.create(input);
	}
}
