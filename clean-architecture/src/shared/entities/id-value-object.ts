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
	 * @returns The identifier value object.
	 */
	public static create(input?: string) {
		return new IdValueObject(input ?? crypto.randomUUID());
	}
}
