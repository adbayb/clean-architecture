import { describe, expect, test } from "vitest";
import { unwrap } from "../../../../shared/entities";
import { ProductEntity } from "./product-entity";

const input = {
	id: "1",
	title: "Coffee",
	brand: "Acme",
	category: "drinks",
	createdAt: "2024-01-01T00:00:00.000Z",
	currency: "USD",
	price: 12.5,
	thumbnail: "image",
};

describe(ProductEntity, () => {
	test("should create an entity from valid data and keep the creation date", () => {
		const entity = unwrap(ProductEntity.create(input));

		expect(entity.id.value).toBe("1");
		expect(entity.price.value).toBe(12.5);
		expect(entity.createdAt.value).toBe("2024-01-01T00:00:00.000Z");
	});

	test.each([
		["price", { ...input, price: -1 }],
		["currency", { ...input, currency: "not currency" }],
		["empty identifier", { ...input, id: "" }],
		["empty title", { ...input, title: "" }],
		["creation date", { ...input, createdAt: "yesterday" }],
		["title", { ...input, title: "a".repeat(280) }],
	])("should reject an invalid %s", (_name, invalidInput) => {
		expect(ProductEntity.create(invalidInput).type).toBe("failure");
	});

	test("should compare entities by identity", () => {
		const first = unwrap(ProductEntity.create(input));
		const second = unwrap(ProductEntity.create({ ...input, title: "Other" }));

		expect(first.isEqualTo(second)).toBe(true);
	});
});
