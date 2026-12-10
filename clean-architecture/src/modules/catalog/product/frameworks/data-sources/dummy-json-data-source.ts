import { success } from "../../../../../shared/entities";
import { NetworkDataSource } from "../../../../../shared/frameworks/data-sources";
import type {
	ProductDataSourceBoundary,
	ProductDataSourceBoundaryDto,
} from "../../adapters/product-entity-gateway";

type ProductDummyJsonDataSourceDto = {
	id: number;
	title: string;
	description: string;
	brand?: string;
	category: string;
	images: string[];
	meta: {
		createdAt: string;
		updatedAt: string;
	};
	price: number;
	stock: number;
	tags: string[];
	thumbnail: string;
};

export class ProductDummyJsonDataSource
	extends NetworkDataSource<ProductDataSourceBoundaryDto, ProductDummyJsonDataSourceDto>
	implements ProductDataSourceBoundary
{
	public constructor() {
		super("https://dummyjson.com/products/");
	}

	public async create(payload: Partial<ProductDataSourceBoundaryDto>) {
		const result = await this.client.post("/add", { body: payload });

		if (result.type === "failure") {
			return result;
		}

		return success(this.toDto(result.payload));
	}

	public async delete(id: number | string) {
		const result = await this.client.delete(`/${id}`);

		if (result.type === "failure") {
			return success(false);
		}

		return success(true);
	}

	public async read(id: number | string) {
		const result = await this.client.get(`/${id}`);

		if (result.type === "failure") {
			return result;
		}

		return success(this.toDto(result.payload));
	}

	public async readMany() {
		const result = await this.client.get<{
			products: ProductDummyJsonDataSourceDto[];
		}>("/");

		if (result.type === "failure") {
			return result;
		}

		return success(
			result.payload.products.map((item) => {
				return this.toDto(item);
			}),
		);
	}

	public toDto(input: ProductDummyJsonDataSourceDto): ProductDataSourceBoundaryDto {
		return {
			id: String(input.id),
			title: input.title,
			brand: input.brand,
			category: input.category,
			createdAt: input.meta.createdAt,
			price: input.price,
			thumbnail: input.thumbnail,
		};
	}
}
