import { describe, expect, test } from "vitest";
import { unwrap } from "../../../../shared/entities";
import { BookmarkEntity } from "./bookmark-entity";

describe(BookmarkEntity, () => {
	test("should create a bookmark identified by its product identifier", () => {
		const entity = unwrap(BookmarkEntity.create({ id: "1", title: "Coffee" }));

		expect(entity.id.value).toBe("1");
		expect(entity.title).toBe("Coffee");
	});

	test.each([
		["identifier", { id: "", title: "Coffee" }],
		["title", { id: "1", title: "" }],
		["blank identifier", { id: " \t", title: "Coffee" }],
		["blank title", { id: "1", title: " \t" }],
	])("should reject an empty %s", (_name, input) => {
		expect(BookmarkEntity.create(input).type).toBe("failure");
	});
});
