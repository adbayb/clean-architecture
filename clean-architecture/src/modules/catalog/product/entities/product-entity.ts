import {
	CreatedAtValueObject,
	Entity,
	Guard,
	IdValueObject,
	PriceValueObject,
	success,
} from "../../../../shared/entities";
import type { EntityGatewayBoundary, Result } from "../../../../shared/entities";

export type ProductEntityFactoryInput = {
	id: string;
	title: string;
	brand: string | undefined;
	category: string;
	createdAt: string;
	price: number;
	thumbnail: string;
};

export type ProductEntityGatewayBoundary = EntityGatewayBoundary<{
	getMany: () => Promise<Result<ProductEntity>[]>;
	getOne: (id: string) => Promise<Result<ProductEntity>>;
	toEntity: (input: ProductEntityFactoryInput) => Result<ProductEntity>;
}>;

export class ProductEntity extends Entity {
	public readonly brand: string | undefined;

	public readonly category: string;

	public readonly createdAt: CreatedAtValueObject;

	public readonly id: IdValueObject;

	public readonly price: PriceValueObject;

	public readonly thumbnail: string;

	public readonly title: string;

	private constructor(
		id: IdValueObject,
		title: string,
		brand: string | undefined,
		category: string,
		createdAt: CreatedAtValueObject,
		price: PriceValueObject,
		thumbnail: string,
	) {
		super();
		this.id = id;
		this.title = title;
		this.brand = brand;
		this.category = category;
		this.createdAt = createdAt;
		this.price = price;
		this.thumbnail = thumbnail;
	}

	public static create({
		id,
		title,
		brand,
		category,
		createdAt,
		price,
		thumbnail,
	}: ProductEntityFactoryInput): Result<ProductEntity> {
		const guardTitleResult = Guard.mustBeLessThanCharacters(title, 280);

		if (guardTitleResult.type === "failure") {
			return guardTitleResult;
		}

		const priceValueObject = PriceValueObject.create(price);

		if (priceValueObject.type === "failure") {
			return priceValueObject;
		}

		return success(
			new ProductEntity(
				IdValueObject.create(id),
				guardTitleResult.payload,
				brand,
				category,
				CreatedAtValueObject.create(createdAt),
				priceValueObject.payload,
				thumbnail,
			),
		);
	}
}
