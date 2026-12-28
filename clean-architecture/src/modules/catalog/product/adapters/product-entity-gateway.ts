import { EntityGateway } from "../../../../shared/adapters";
import type { DataSourceBoundary } from "../../../../shared/adapters";
import { ProductEntity } from "../entities/product-entity";
import type { ProductEntityInput, ProductEntityGatewayBoundary } from "../entities/product-entity";

export type ProductDataSourceBoundary = DataSourceBoundary<
	ProductDataSourceBoundaryDto,
	"readMany"
>;

export type ProductDataSourceBoundaryDto = ProductEntityInput;

export class ProductEntityGateway
	extends EntityGateway<ProductDataSourceBoundary, ProductDataSourceBoundaryDto>
	implements ProductEntityGatewayBoundary
{
	public async getMany() {
		const results = await this.dataSource.readMany();

		return results.map((result) => {
			return result.type === "failure" ? result : this.toEntity(result.payload);
		});
	}

	protected toEntity(input: ProductDataSourceBoundaryDto) {
		return ProductEntity.create(input);
	}
}
