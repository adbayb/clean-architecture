/**
 * [Value objects](https://en.wikipedia.org/wiki/Value_object) represent a value without an
 * identity, such as a price or a date. Subclasses validate their inputs and protect their values
 * from mutation. This base class freezes the wrapper, not nested values.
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
