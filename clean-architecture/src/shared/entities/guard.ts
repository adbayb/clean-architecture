import { DomainError } from "./domain-error";
import { failure, success } from "./result";
import type { Result } from "./result";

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
	mustBeDefinedAndNonNull<Input>(input: Input) {
		if (input === null || input === undefined) {
			return failure(
				new DomainError("invalid", `\`${String(input)}\` must be defined and non null`),
			);
		}

		return success(input);
	},
	mustBeIsoDate(input: string) {
		if (!isIsoDate(input)) {
			return failure(new DomainError("invalid", `\`${input}\` must be an ISO date`));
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

const isoDatePattern =
	/^(?<day>\d{4}-\d{2}-\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?$/u;

const isIsoDate = (input: string) => {
	const day = isoDatePattern.exec(input)?.groups?.day;

	if (day === undefined || Number.isNaN(Date.parse(input))) {
		return false;
	}

	// `Date` rolls a day missing from its month over to the next one: 2024-02-30 becomes 2024-03-01.
	return new Date(`${day}T00:00:00.000Z`).toISOString().startsWith(day);
};
