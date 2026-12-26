import { Guard } from "./guard";
import { success } from "./result";
import type { Result } from "./result";
import { ValueObject } from "./value-object";

/**
 * IdValueObject is a [value object](https://softwareengineering.stackexchange.com/a/372781) to
 * enforce type safety.
 *
 * It prevents primitive obsession code smell introduction leading to weak type checking. Indeed,
 * for example, if a function takes both a ID and an Address, it is possible to pass them in the
 * wrong order if they are both strings but impossible if they are represented through a dedicated
 * type)).
 */
export class IdValueObject extends ValueObject<string> {
	/**
	 * Creates an identifier from an existing value, or generates a new one when omitted.
	 *
	 * @param input - The existing identifier.
	 * @returns The identifier value object, or a failure when the identifier is empty.
	 */
	public static create(input: string = crypto.randomUUID()): Result<IdValueObject> {
		const failedGuard = Guard.against(Guard.mustBeNonEmptyString(input));

		if (failedGuard) {
			return failedGuard;
		}

		return success(new IdValueObject(input));
	}
}
