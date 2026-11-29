import { createValueObjectFactory } from "../primitives";
import type { ValueObject } from "../primitives";

export type CreatedAtValueObject = ValueObject<Value>;

type Value = string;

/** Creates a creation date from an existing ISO date, or from the current time when omitted. */
export const createCreatedAtValueObject = createValueObjectFactory<
	CreatedAtValueObject,
	undefined | Value
>((helpers, input) => {
	const valueObject: CreatedAtValueObject = {
		isEqualTo(value) {
			return helpers.isEqualTo(valueObject, value);
		},
		value: input ?? new Date().toISOString(),
	};

	return valueObject;
});
