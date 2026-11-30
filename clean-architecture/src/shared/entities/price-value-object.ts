import { Guard } from "./guard";
import { success } from "./result";
import type { Result } from "./result";
import type { ValueObject } from "./value-object";
import { createValueObjectFactory } from "./value-object";

export type PriceValueObject = ValueObject<Value>;

type Value = number;

export const createPriceValueObject = createValueObjectFactory<Result<PriceValueObject>, Value>(
	(helpers, input) => {
		const failedGuard = Guard.against(Guard.mustBeNonNegativeNumber(input));

		if (failedGuard) {
			return failedGuard;
		}

		const valueObject: PriceValueObject = {
			isEqualTo(value) {
				return helpers.isEqualTo(valueObject, value);
			},
			value: input,
		};

		return success(valueObject);
	},
);
