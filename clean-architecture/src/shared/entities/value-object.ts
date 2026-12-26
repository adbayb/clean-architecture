/**
 * [Value Objects](https://en.wikipedia.org/wiki/Value_object) are immutable entities whose value is
 * completely determined by their attributes. They encapsulate data related to a specific concept,
 * such as color, address, phone number, price, etc. Immutability is the main characteristic of VOs,
 * which means that their values never change once they are initialized.
 *
 * A value object has three main characteristics: no identity, immutability and self validation:
 *
 * - No identity: In contrast to an entity represented by a distinct identity through its whole
 *   lifespan, a value object has no conceptual identity but rather describe some characteristics of
 *   a thing. A value object is defined by its attributes instead of an identifier and it can be
 *   thought of as an attribute of an entity. Two value objects are equal if and only if they have
 *   the same type and the same value, in contrast to identifier equality for entities.
 * - Immutability: By its nature (a value object has no lifecycle), changing a value object attribute
 *   leads to the creation of a new instance instead of a mutation of the existing instance. On the
 *   contrary, entities are almost always mutable.
 * - Self validation: A Value Object must check for the consistency of its values. Every formal
 *   validations must happen at value object construction time.
 *
 * The constructor is protected and subclasses expose a static `create` method: construction is the
 * only place where validation happens, and it returns a `Result` when the input can be invalid.
 */
export abstract class ValueObject<
	Value extends boolean | number | string = boolean | number | string,
> {
	public readonly value: Value;

	protected constructor(value: Value) {
		this.value = value;
		// Immutability is enforced by design via read-only type and mutation lock (Object.freeze).
		Object.freeze(this);
	}

	/**
	 * Compares the type, then the value: an identifier never equals a date holding the same string.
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

		return Object.is(this.value, input.value);
	}
}
