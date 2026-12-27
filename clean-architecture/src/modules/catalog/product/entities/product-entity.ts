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
}>;

export type ProductEntityInput = {
	id: string;
	title: string;
	brand: string | undefined;
	category: string;
	createdAt: string;
	currency: string;
	price: number;
	thumbnail: string;
};

type ProductEntityAttributes = {
	id: IdValueObject;
	title: string;
	brand: string | undefined;
	category: string;
	createdAt: CreatedAtValueObject;
	currency: string;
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

	public get currency() {
		return this.attributes.currency;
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
		currency,
		price,
		thumbnail,
	}: ProductEntityInput): Result<ProductEntity> {
		const failedGuard = Guard.against(
			Guard.mustBeNonEmptyString(title),
			Guard.mustBeLessThanCharacters(title, 280),
			Guard.mustBeCurrency(currency),
		);

		if (failedGuard) {
			return failedGuard;
		}

		const idValueObject = IdValueObject.create(id);

		if (idValueObject.type === "failure") {
			return idValueObject;
		}

		const createdAtValueObject = CreatedAtValueObject.create(createdAt);

		if (createdAtValueObject.type === "failure") {
			return createdAtValueObject;
		}

		const priceValueObject = PriceValueObject.create(price);

		if (priceValueObject.type === "failure") {
			return priceValueObject;
		}

		return success(
			new ProductEntity({
				id: idValueObject.payload,
				title,
				brand,
				category,
				createdAt: createdAtValueObject.payload,
				currency,
				price: priceValueObject.payload,
				thumbnail,
			}),
		);
	}
}
