import { DomainError, Guard, failure, success } from "../../../../../shared/entities";
import { NetworkDataSource } from "../../../../../shared/frameworks/data-sources";
import type {
	ProductDataSourceBoundary,
	ProductDataSourceBoundaryDto,
} from "../../adapters/product-entity-gateway";

/** The fields read from a DummyJSON product, which has more of them. */
type ProductDummyJsonDataSourceDto = {
	id: number;
	title: string;
	brand?: string;
	category: string;
	meta: {
		createdAt: string;
	};
	price: number;
	thumbnail: string;
};

export class ProductDummyJsonDataSource
	extends NetworkDataSource<ProductDataSourceBoundaryDto>
	implements ProductDataSourceBoundary
{
	public constructor() {
		super("https://dummyjson.com/products/");
	}

	private static isProduct(input: unknown): input is ProductDummyJsonDataSourceDto {
		return (
			ProductDummyJsonDataSource.isRecord(input) &&
			typeof input.id === "number" &&
			typeof input.title === "string" &&
			["string", "undefined"].includes(typeof input.brand) &&
			typeof input.category === "string" &&
			ProductDummyJsonDataSource.isRecord(input.meta) &&
			typeof input.meta.createdAt === "string" &&
			typeof input.price === "number" &&
			typeof input.thumbnail === "string"
		);
	}

	private static isProductList(input: unknown): input is { products: unknown[] } {
		return ProductDummyJsonDataSource.isRecord(input) && Array.isArray(input.products);
	}

	private static isRecord(input: unknown): input is Record<string, unknown> {
		return Guard.mustBeRecord(input).type === "success";
	}

	public async readMany() {
		// DummyJSON returns the first 30 products by default, and all of them with a limit of 0.
		const result = await this.client.get("/?limit=0");

		if (result.type === "failure") {
			return [result];
		}

		if (!ProductDummyJsonDataSource.isProductList(result.payload)) {
			return [failure(new DomainError("unavailable", "DummyJSON returned no product list."))];
		}

		return result.payload.products.map((item) => {
			return this.toDto(item);
		});
	}

	protected toDto(input: unknown) {
		if (!ProductDummyJsonDataSource.isProduct(input)) {
			return failure(new DomainError("invalid", "DummyJSON returned a malformed product."));
		}

		return success({
			id: String(input.id),
			title: input.title,
			brand: input.brand,
			category: input.category,
			createdAt: input.meta.createdAt,
			currency: "USD",
			price: input.price,
			thumbnail: input.thumbnail,
		});
	}
}
