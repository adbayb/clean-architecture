import { describe, expect, expectTypeOf, test } from "vitest";
import { Entity } from "./entity";
import { IdValueObject } from "./id-value-object";
import { success, unwrap } from "./result";

// An entity declaring no constructor inherits the protected one of `Entity`.
class NoConstructorEntity extends Entity {}

class OtherEntity extends Entity {
	public static create(id: string) {
		return new OtherEntity({ id: unwrap(IdValueObject.create(id)) });
	}
}

class TestEntity extends Entity {
	public get frozen() {
		return Object.isFrozen(this.attributes);
	}

	public static create(id: string) {
		const idValueObject = IdValueObject.create(id);

		return idValueObject.type === "failure"
			? idValueObject
			: success(new TestEntity({ id: idValueObject.payload }));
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

	test("should expose the identity and freeze the attributes", () => {
		const entity = unwrap(TestEntity.create("1"));

		expect(entity.id.value).toBe("1");
		expect(entity.frozen).toBe(true);
	});

	test("should not be constructible from outside the class", () => {
		type PublicConstructor = new (...input: never[]) => unknown;

		expectTypeOf<typeof TestEntity>().not.toExtend<PublicConstructor>();
		expectTypeOf<typeof NoConstructorEntity>().not.toExtend<PublicConstructor>();
	});

	test("should not equal an entity of another type sharing its identifier", () => {
		expect(unwrap(TestEntity.create("1")).isEqualTo(OtherEntity.create("1"))).toBe(false);
	});
});
