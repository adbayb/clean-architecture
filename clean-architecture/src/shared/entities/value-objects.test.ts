import { describe, expect, test } from "vitest";
import { CreatedAtValueObject } from "./created-at-value-object";
import { IdValueObject } from "./id-value-object";
import { PriceValueObject } from "./price-value-object";
import { ValueObject } from "./value-object";

class TestValueObject extends ValueObject<number> {
	public static create(value: number) {
		return new TestValueObject(value);
	}
}

describe(ValueObject, () => {
	test("should freeze the created value object", () => {
		expect(Object.isFrozen(TestValueObject.create(1))).toBe(true);
	});

	test("should compare structurally, and reject nullish values", () => {
		expect(TestValueObject.create(1).isEqualTo(TestValueObject.create(1))).toBe(true);
		expect(TestValueObject.create(1).isEqualTo(TestValueObject.create(2))).toBe(false);
		expect(TestValueObject.create(1).isEqualTo(undefined)).toBe(false);
	});
});

describe(IdValueObject, () => {
	test("should keep a given identifier, generate one otherwise, and compare by value", () => {
		expect(IdValueObject.create("1").value).toBe("1");
		expect(IdValueObject.create().value).not.toBe(IdValueObject.create().value);
		expect(IdValueObject.create("1").isEqualTo(IdValueObject.create("1"))).toBe(true);
		expect(IdValueObject.create("1").isEqualTo(IdValueObject.create("2"))).toBe(false);
	});
});

describe(PriceValueObject, () => {
	test("should accept non-negative prices and reject negative ones", () => {
		expect(PriceValueObject.create(12.5)).toMatchObject({
			payload: { value: 12.5 },
			type: "success",
		});

		expect(PriceValueObject.create(-0.01).type).toBe("failure");
	});
});

describe(CreatedAtValueObject, () => {
	test("should keep a given date, or use the current time", () => {
		const date = "2024-01-01T00:00:00.000Z";
		const now = CreatedAtValueObject.create(undefined).value;

		expect(CreatedAtValueObject.create(date).value).toBe(date);
		expect(Number.isNaN(Date.parse(now))).toBe(false);
	});
});
