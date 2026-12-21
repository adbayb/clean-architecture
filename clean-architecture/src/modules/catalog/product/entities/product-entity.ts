import {
	CreatedAtValueObject,
	Entity,
	Guard,
	IdValueObject,
	PriceValueObject,
	success,
} from "../../../../shared/entities";
import type { EntityGatewayBoundary, Result } from "../../../../shared/entities";

export type ProductEntityGatewayBoundary = EntityGatewayBoundary<{
	getMany: () => Promise<Result<ProductEntity>[]>;
	getOne: (id: string) => Promise<Result<ProductEntity>>;
	subscribe: (listener: () => void) => () => void;
	toEntity: (input: ProductEntityInput) => Result<ProductEntity>;
}>;

export type ProductEntityInput = {
	id: string;
	title: string;
	brand: string | undefined;
	category: string;
	createdAt: string;
	price: number;
	thumbnail: string;
};

type ProductEntityAttributes = {
	id: IdValueObject;
	title: string;
	brand: string | undefined;
	category: string;
	createdAt: CreatedAtValueObject;
	price: PriceValueObject;
	thumbnail: string;
};

export class ProductEntity extends Entity<ProductEntityAttributes> {
	public get brand() {
		return this.attributes.brand;
	}

	public get category() {
		return this.attributes.category;
	}

	public get createdAt() {
		return this.attributes.createdAt;
	}

	public get price() {
		return this.attributes.price;
	}

	public get thumbnail() {
		return this.attributes.thumbnail;
	}

	public get title() {
		return this.attributes.title;
	}

	public static create({
		id,
		title,
		brand,
		category,
		createdAt,
		price,
		thumbnail,
	}: ProductEntityInput): Result<ProductEntity> {
		const failedGuard = Guard.against(Guard.mustBeLessThanCharacters(title, 280));

		if (failedGuard) {
			return failedGuard;
		}

		const priceValueObject = PriceValueObject.create(price);

		if (priceValueObject.type === "failure") {
			return priceValueObject;
		}

		return success(
			new ProductEntity({
				id: IdValueObject.create(id),
				title,
				brand,
				category,
				createdAt: CreatedAtValueObject.create(createdAt),
				price: priceValueObject.payload,
				thumbnail,
			}),
		);
	}
}
