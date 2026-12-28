/**
 * [Value Objects](https://en.wikipedia.org/wiki/Value_object) are immutable objects whose value is
 * determined by their attributes. They encapsulate data related to a specific concept, such as
 * color, address, phone number, or price.
 *
 * A value object has three main characteristics: no identity, immutability, and self-validation:
 *
 * - No identity: Unlike an entity with a distinct identity throughout its lifespan, a value object
 *   describes characteristics of a thing. Two value objects are equal when they have the same type
 *   and their values serialize equally, rather than having the same identifier or reference.
 * - Immutability: Changing a value object's attributes creates a new instance instead of mutating the
 *   existing one. This base class freezes the wrapper, not nested values; subclasses must protect
 *   any nested values from mutation.
 * - Self-validation: A value object checks the consistency of its values when it is constructed.
 *
 * Subclasses use the protected constructor and expose a static `create` method: construction is the
 * only place where validation happens, and it returns a `Result` when the input can be invalid.
 */
export abstract class ValueObject<Value = unknown> {
	public readonly value: Value;

	protected constructor(value: Value) {
		this.value = value;
		Object.freeze(this);
	}

	/**
	 * Compares the type, then the JSON serialization of the value. An identifier never equals a
	 * date holding the same string.
	 *
	 * @param input - The value to compare with.
	 * @returns Whether both are the same kind of value object with the same value.
	 */
	public isEqualTo(input: unknown): input is this {
		if (this === input) {
			return true;
		}

		if (!(input instanceof ValueObject) || input.constructor !== this.constructor) {
			return false;
		}

		return JSON.stringify(this.value) === JSON.stringify(input.value);
	}
}
