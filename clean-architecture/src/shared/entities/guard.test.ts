import { describe, expect, test } from "vitest";
import { Guard } from "./guard";
import type { Result } from "./result";

describe("guard clauses", () => {
	test.each<[string, Result<unknown>, Result<unknown>]>([
		[
			"mustBeDefinedAndNonNull",
			Guard.mustBeDefinedAndNonNull(undefined),
			Guard.mustBeDefinedAndNonNull(0),
		],
		["mustBeNonEmptyString", Guard.mustBeNonEmptyString(""), Guard.mustBeNonEmptyString("a")],
		[
			"mustBeLessThanCharacters",
			Guard.mustBeLessThanCharacters("abc", 3),
			Guard.mustBeLessThanCharacters("ab", 3),
		],
		[
			"mustBeNonNegativeNumber",
			Guard.mustBeNonNegativeNumber(-1),
			Guard.mustBeNonNegativeNumber(0),
		],
		[
			"mustBeNonEmptyString (blank)",
			Guard.mustBeNonEmptyString(" "),
			Guard.mustBeNonEmptyString("a"),
		],
		["mustBeRecord", Guard.mustBeRecord([]), Guard.mustBeRecord({})],
	])("should fail then succeed with %s", (_name, invalid, valid) => {
		expect(invalid.type).toBe("failure");
		expect(valid.type).toBe("success");
	});

	test("should return the first failed guard", () => {
		const failed = Guard.against(
			Guard.mustBeNonEmptyString("a"),
			Guard.mustBeNonEmptyString(""),
		);

		expect(failed?.type).toBe("failure");
		expect(Guard.against(Guard.mustBeNonEmptyString("a"))).toBeUndefined();
	});

	test.each(["yesterday", "1", "foo 1", "2024-02-30", "2024-13-01", "2024-01-01T25:00:00Z"])(
		"should reject %s as an ISO date",
		(input) => {
			expect(Guard.mustBeIsoDate(input).type).toBe("failure");
		},
	);

	test.each(["2024-02-29", "2024-01-01T10:00:00.000Z", "2024-01-01T00:30:00+02:00"])(
		"should accept %s as an ISO date",
		(input) => {
			expect(Guard.mustBeIsoDate(input).type).toBe("success");
		},
	);
});
