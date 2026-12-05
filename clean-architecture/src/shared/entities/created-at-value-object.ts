import { ValueObject } from "./value-object";

export class CreatedAtValueObject extends ValueObject<string> {
	/**
	 * Creates a creation date from an existing ISO date, or from the current time when omitted.
	 *
	 * @param input - The existing ISO date.
	 * @returns The creation date value object.
	 */
	public static create(input?: string) {
		return new CreatedAtValueObject(input ?? new Date().toISOString());
	}
}
