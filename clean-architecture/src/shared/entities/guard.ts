import { DomainError } from "./domain-error";
import { failure, success } from "./result";
import type { Result } from "./result";

const isoDatePattern =
	/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))?$/u;

const currencyPattern = /^[A-Z]{3}$/u;

/**
 * A record exposing guard clauses. A guard clause is a pre-condition check used to avoid errors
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
	mustBeCurrency(input: string) {
		return currencyPattern.test(input)
			? success(input)
			: failure(new DomainError("invalid", `\`${input}\` must be a currency code`));
	},
	mustBeDate(input: string) {
		if (
			!isoDatePattern.test(input) ||
			Number.isNaN(Date.parse(input)) ||
			new Date(`${input.slice(0, 10)}T00:00:00.000Z`).toISOString().slice(0, 10) !==
				input.slice(0, 10)
		) {
			return failure(new DomainError("invalid", `\`${input}\` must be a valid date`));
		}

		return success(input);
	},
	mustBeDefinedAndNonNull<Input>(input: Input) {
		if (input === null || input === undefined) {
			return failure(
				new DomainError("invalid", `\`${String(input)}\` must be defined and non null`),
			);
		}

		return success(input);
	},
	mustBeLessThanCharacters(input: string, length: number) {
		if (input.length >= length) {
			return failure(
				new DomainError("invalid", `\`${input}\` must be less than ${length} characters`),
			);
		}

		return success(input);
	},
	mustBeNonEmptyString(input: string) {
		if (input.trim().length === 0) {
			return failure(new DomainError("invalid", `\`${input}\` must be non empty`));
		}

		return success(input);
	},
	mustBeNonNegativeNumber(input: number) {
		if (!Number.isFinite(input) || input < 0) {
			return failure(
				new DomainError("invalid", `\`${input}\` must be a finite non-negative number`),
			);
		}

		return success(input);
	},
	mustBeRecord<Input>(input: Input) {
		if (input === null || typeof input !== "object" || Array.isArray(input)) {
			return failure(
				new DomainError("invalid", `\`${String(input)}\` must be a record type`),
			);
		}

		return success(input);
	},
};
