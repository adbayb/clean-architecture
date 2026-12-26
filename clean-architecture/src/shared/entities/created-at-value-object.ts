import { Guard } from "./guard";
import { success } from "./result";
import type { Result } from "./result";
import { ValueObject } from "./value-object";

export class CreatedAtValueObject extends ValueObject<string> {
	/**
	 * Creates a creation date from an ISO date: the current time is read outside of the entities.
	 *
	 * @param input - The ISO date.
	 * @returns The creation date value object, or a failure when the date is invalid.
	 */
	public static create(input: string): Result<CreatedAtValueObject> {
		const failedGuard = Guard.against(Guard.mustBeIsoDate(input));

		if (failedGuard) {
			return failedGuard;
		}

		return success(new CreatedAtValueObject(input));
	}
}
