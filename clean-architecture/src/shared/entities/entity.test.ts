import { describe, expect, test } from "vitest";
import { Entity } from "./entity";
import { IdValueObject } from "./id-value-object";
import { failure, success, unwrap } from "./result";

class TestEntity extends Entity {
	public readonly id: IdValueObject;

	private constructor(id: IdValueObject) {
		super();
		this.id = id;
	}

	public static create(id: string) {
		if (id === "") {
			return failure(new TypeError("empty"));
		}

		return success(new TestEntity(IdValueObject.create(id)));
	}
}

describe(Entity, () => {
	test("should forward the factory result, failures included", () => {
		expect(unwrap(TestEntity.create("1")).id.value).toBe("1");
		expect(TestEntity.create("").type).toBe("failure");
	});

	test("should compare entities by identity, not by reference", () => {
		const entity = unwrap(TestEntity.create("1"));
		const same = unwrap(TestEntity.create("1"));
		const other = unwrap(TestEntity.create("2"));

		expect(entity.isEqualTo(entity)).toBe(true);
		expect(entity.isEqualTo(same)).toBe(true);
		expect(entity.isEqualTo(other)).toBe(false);
	});

	test.each([undefined, "1", 1, [], {}, { id: IdValueObject.create("1") }])(
		"should not equal the non-entity %j",
		(value) => {
			expect(unwrap(TestEntity.create("1")).isEqualTo(value)).toBe(false);
		},
	);
});
