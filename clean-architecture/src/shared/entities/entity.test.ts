import { describe, expect, test } from "vitest";
import { createEntityFactory } from "./entity";
import { createIdValueObject } from "./id-value-object";
import { failure, success, unwrap } from "./result";

const createEntity = createEntityFactory<
	{ id: ReturnType<typeof createIdValueObject>; isEqualTo: (input: unknown) => input is never },
	{ id: string }
>((helpers, { id }) => {
	if (id === "") {
		return failure(new TypeError("empty"));
	}

	const entity = {
		id: createIdValueObject(id),
		isEqualTo(input: unknown): input is never {
			return helpers.isEqualTo(entity as never, input);
		},
	};

	return success(entity);
});

describe(createEntityFactory, () => {
	test("should forward the factory result, failures included", () => {
		expect(unwrap(createEntity({ id: "1" })).id.value).toBe("1");
		expect(createEntity({ id: "" }).type).toBe("failure");
	});

	test("should compare entities by identity, not by reference", () => {
		const entity = unwrap(createEntity({ id: "1" }));
		const same = unwrap(createEntity({ id: "1" }));
		const other = unwrap(createEntity({ id: "2" }));

		expect(entity.isEqualTo(entity)).toBe(true);
		expect(entity.isEqualTo(same)).toBe(true);
		expect(entity.isEqualTo(other)).toBe(false);
	});

	test.each([undefined, "1", 1, [], {}, { id: createIdValueObject("1") }])(
		"should not equal the non-entity %j",
		(value) => {
			expect(unwrap(createEntity({ id: "1" })).isEqualTo(value)).toBe(false);
		},
	);
});
