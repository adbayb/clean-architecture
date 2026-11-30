import { describe, expect, test } from "vitest";
import { unwrap } from "../../../../shared/entities";
import { createProductEntity } from "./product-entity";

const input = {
	id: "1",
	title: "Coffee",
	brand: "Acme",
	category: "drinks",
	createdAt: "2024-01-01T00:00:00.000Z",
	price: 12.5,
	thumbnail: "image",
};

describe(createProductEntity, () => {
	test("should create an entity from valid data and keep the creation date", () => {
		const entity = unwrap(createProductEntity(input));

		expect(entity.id.value).toBe("1");
		expect(entity.price.value).toBe(12.5);
		expect(entity.createdAt.value).toBe("2024-01-01T00:00:00.000Z");
	});

	test.each([
		["price", { ...input, price: -1 }],
		["title", { ...input, title: "a".repeat(280) }],
	])("should reject an invalid %s", (_name, invalidInput) => {
		expect(createProductEntity(invalidInput).type).toBe("failure");
	});

	test("should compare entities by identity", () => {
		const first = unwrap(createProductEntity(input));
		const second = unwrap(createProductEntity({ ...input, title: "Other" }));

		expect(first.isEqualTo(second)).toBe(true);
	});
});
