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
		["mustBeDate", Guard.mustBeDate("yesterday"), Guard.mustBeDate("2024-01-01")],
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
});
