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
 * An entity is defined by its identity rather than by its attributes. Subclasses expose a private
 * constructor and a static `create` method returning a `Result`: construction is the only place
 * where invariants are checked.
 */
export abstract class Entity {
	public abstract readonly id: IdValueObject;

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
