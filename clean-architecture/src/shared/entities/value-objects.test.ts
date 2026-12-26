import { describe, expect, test } from "vitest";
import { CreatedAtValueObject } from "./created-at-value-object";
import { IdValueObject } from "./id-value-object";
import { PriceValueObject } from "./price-value-object";
import { unwrap } from "./result";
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

const createId = (input?: string) => {
	return unwrap(IdValueObject.create(input));
};

describe(IdValueObject, () => {
	test("should keep a given identifier, generate one otherwise, and compare by value", () => {
		expect(createId("1").value).toBe("1");
		expect(createId().value).not.toBe(createId().value);
		expect(createId("1").isEqualTo(createId("1"))).toBe(true);
		expect(createId("1").isEqualTo(createId("2"))).toBe(false);
	});
});

describe("value object validation", () => {
	test("should reject an empty identifier", () => {
		expect(IdValueObject.create("").type).toBe("failure");
	});

	test.each([Number.NaN, Number.POSITIVE_INFINITY])("should reject the price %d", (price) => {
		expect(PriceValueObject.create(price).type).toBe("failure");
	});

	test("should not equal another type holding the same value, nor a look-alike", () => {
		const date = "2024-01-01T00:00:00.000Z";
		const id = createId(date);
		const createdAt = unwrap(CreatedAtValueObject.create(date));

		expect(id.isEqualTo(createdAt)).toBe(false);
		expect(id.isEqualTo({ value: date })).toBe(false);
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
		const now = unwrap(CreatedAtValueObject.create(undefined)).value;

		expect(unwrap(CreatedAtValueObject.create(date)).value).toBe(date);
		expect(Number.isNaN(Date.parse(now))).toBe(false);
	});

	test("should reject an invalid date", () => {
		expect(CreatedAtValueObject.create("yesterday").type).toBe("failure");
	});
});
