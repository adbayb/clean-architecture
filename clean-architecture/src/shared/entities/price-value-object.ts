import { Guard } from "./guard";
import { success } from "./result";
import type { Result } from "./result";
import { ValueObject } from "./value-object";

export class PriceValueObject extends ValueObject<number> {
	public static create(input: number): Result<PriceValueObject> {
		const failedGuard = Guard.against(Guard.mustBeNonNegativeNumber(input));

		if (failedGuard) {
			return failedGuard;
		}

		return success(new PriceValueObject(input));
	}
}
