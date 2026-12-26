import { Guard } from "./guard";
import { success } from "./result";
import type { Result } from "./result";
import { ValueObject } from "./value-object";

export class CreatedAtValueObject extends ValueObject<string> {
	/**
	 * Creates a creation date from an existing ISO date, or from the current time when omitted.
	 *
	 * @param input - The existing ISO date.
	 * @returns The creation date value object, or a failure when the date is invalid.
	 */
	public static create(input = new Date().toISOString()): Result<CreatedAtValueObject> {
		const failedGuard = Guard.against(Guard.mustBeDate(input));

		if (failedGuard) {
			return failedGuard;
		}

		return success(new CreatedAtValueObject(input));
	}
}
