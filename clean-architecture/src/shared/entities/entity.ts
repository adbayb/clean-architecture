import type { AnyInput } from "./any-input";
import type { IdValueObject } from "./id-value-object";
import type { Mapper } from "./mapper";
import type { Result } from "./result";

/** The attributes every entity carries: its identity. */
export type EntityAttributes = { id: IdValueObject };

export type EntityGatewayBoundary<
	Contract extends EntityGatewayBoundaryContract = EntityGatewayBoundaryContract,
> = Contract;

type EntityGatewayBoundaryContract = {
	/** Calls `listener` after each change and returns the function removing it. */
	subscribe: (listener: () => void) => () => void;
	toEntity: Mapper<AnyInput, Result<Entity>>;
};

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

	public isEqualTo(input: unknown): input is this {
		if (this === input) {
			return true;
		}

		if (!(input instanceof Entity)) {
			return false;
		}

		return this.id.isEqualTo(input.id);
	}
}
