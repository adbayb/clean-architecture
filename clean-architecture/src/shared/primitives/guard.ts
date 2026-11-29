import { failure, success } from "./result";
import type { Result } from "./result";

/**
 * A record exposing guard clauses. A guard clause is an pre-condition check used to avoid errors
 * during execution. It allows immediately exiting the function if it is not fulfilled, either with
 * a return statement or an exception.
 *
 * @see https://deviq.com/design-patterns/guard-clause
 */
export const Guard = {
	against(...results: Result<unknown>[]) {
		return results.find((guard) => {
			return guard.type === "failure";
		});
	},
	mustBeDefinedAndNonNull<Input>(input: Input) {
		if (input === null || input === undefined) {
			return failure(new TypeError(`\`${String(input)}\` must be defined and non null`));
		}

		return success(input);
	},
	mustBeLessThanCharacters(input: string, length: number) {
		if (input.length >= length) {
			return failure(new TypeError(`\`${input}\` must be less than ${length} characters`));
		}

		return success(input);
	},
	mustBeNonEmptyString(input: string) {
		if (input.length === 0) {
			return failure(new TypeError(`\`${input}\` must be non empty`));
		}

		return success(input);
	},
	mustBeNonNegativeNumber(input: number) {
		if (input < 0) {
			return failure(new TypeError(`\`${input}\` must be a non-negative number`));
		}

		return success(input);
	},
	mustBeRecord<Input>(input: Input) {
		if (input === null || typeof input !== "object" || Array.isArray(input)) {
			return failure(new TypeError(`\`${String(input)}\` must be a record type`));
		}

		return success(input);
	},
};
