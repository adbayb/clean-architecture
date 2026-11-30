import { describe, expect, test } from "vitest";
import { unwrap } from "../../../../shared/entities";
import { createBookmarkEntity } from "./bookmark-entity";

describe(createBookmarkEntity, () => {
	test("should create a bookmark identified by its product identifier", () => {
		const entity = unwrap(createBookmarkEntity({ id: "1", title: "Coffee" }));

		expect(entity.id.value).toBe("1");
		expect(entity.title).toBe("Coffee");
	});

	test.each([
		["identifier", { id: "", title: "Coffee" }],
		["title", { id: "1", title: "" }],
	])("should reject an empty %s", (_name, input) => {
		expect(createBookmarkEntity(input).type).toBe("failure");
	});
});
