import { describe, expect, test } from "vitest";
import { createCreatedAtValueObject } from "./created-at-value-object";
import { createIdValueObject } from "./id-value-object";
import { createPriceValueObject } from "./price-value-object";
import type { ValueObject } from "./value-object";
import { createValueObjectFactory } from "./value-object";

describe(createValueObjectFactory, () => {
	const create = createValueObjectFactory<ValueObject<number>, number>((helpers, value) => {
		const valueObject: ValueObject<number> = {
			isEqualTo(input): input is ValueObject<number> {
				return helpers.isEqualTo(valueObject, input);
			},
			value,
		};

		return valueObject;
	});

	test("should freeze the created value object", () => {
		expect(Object.isFrozen(create(1))).toBe(true);
	});

	test("should compare structurally, and reject nullish values", () => {
		expect(create(1).isEqualTo(create(1))).toBe(true);
		expect(create(1).isEqualTo(create(2))).toBe(false);
		expect(create(1).isEqualTo(undefined)).toBe(false);
	});
});

describe(createIdValueObject, () => {
	test("should keep a given identifier, generate one otherwise, and compare by value", () => {
		expect(createIdValueObject("1").value).toBe("1");
		expect(createIdValueObject(undefined).value).not.toBe(createIdValueObject(undefined).value);
		expect(createIdValueObject("1").isEqualTo(createIdValueObject("1"))).toBe(true);
		expect(createIdValueObject("1").isEqualTo(createIdValueObject("2"))).toBe(false);
	});
});

describe(createPriceValueObject, () => {
	test("should accept non-negative prices and reject negative ones", () => {
		expect(createPriceValueObject(12.5)).toMatchObject({
			payload: { value: 12.5 },
			type: "success",
		});

		expect(createPriceValueObject(-0.01).type).toBe("failure");
	});
});

describe(createCreatedAtValueObject, () => {
	test("should keep a given date, or use the current time", () => {
		const date = "2024-01-01T00:00:00.000Z";
		const now = createCreatedAtValueObject(undefined).value;

		expect(createCreatedAtValueObject(date).value).toBe(date);
		expect(Number.isNaN(Date.parse(now))).toBe(false);
	});
});
