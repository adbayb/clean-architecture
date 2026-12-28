import type { AnyRecord } from "./any-record";
import type { IdValueObject } from "./id-value-object";

/** The attributes every entity carries: its identity. */
export type EntityAttributes = { id: IdValueObject };
/**
 * The contract through which use cases reach entities. Each entity slice declares only the
 * operations its use cases call: how data is mapped to entities stays a detail of the gateway.
 */
export type EntityGatewayBoundary<Contract extends AnyRecord = AnyRecord> = Contract;

/**
 * An entity is defined by its identity rather than by its attributes: two entities with the same
 * attributes but different identifiers are different, unlike value objects.
 *
 * It owns the constructor, which is protected: subclasses declare no constructor, and their static
 * `create` method (and the guards it runs) is the only way to build one, passing exactly the
 * attributes fixed by the type argument. Attributes are frozen and kept protected: subclasses
 * expose what they need through getters.
 */
export abstract class Entity<Attributes extends EntityAttributes = EntityAttributes> {
	public get id() {
		return this.attributes.id;
	}

	protected readonly attributes: Readonly<Attributes>;

	protected constructor(attributes: Attributes) {
		this.attributes = Object.freeze({ ...attributes });
	}

	/**
	 * Compares the type, then the identity: a product never equals a bookmark sharing its
	 * identifier.
	 *
	 * @param input - The value to compare with.
	 * @returns Whether both are the same entity.
	 */
	public isEqualTo(input: unknown): input is this {
		if (this === input) {
			return true;
		}

		if (!(input instanceof Entity) || input.constructor !== this.constructor) {
			return false;
		}

		return this.id.isEqualTo(input.id);
	}
}
