import type { AnyInput } from "./any-input";
import type { IdValueObject } from "./id-value-object";
import type { Mapper } from "./mapper";
import type { Result } from "./result";

export type EntityGatewayBoundary<
	Input extends {
		toEntity: Mapper<AnyInput, Result<Entity>>;
	} = {
		toEntity: Mapper<AnyInput, Result<Entity>>;
	},
> = Input;

/**
 * An entity is defined by its identity rather than by its attributes. Its constructor is protected,
 * and subclasses declare a private one with a static `create` method returning a `Result`:
 * construction is the only place where invariants are checked.
 */
export abstract class Entity {
	public abstract readonly id: IdValueObject;

	/*
	 * Protected: an entity cannot be instantiated from outside its class, so its static `create`
	 * method (and the guards it runs) is the only way to build one.
	 */
	protected constructor() {
		// Nothing to initialize: subclasses own their state.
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
