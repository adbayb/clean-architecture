import { describe, expect, test } from "vitest";
import { createInMemoryBookmarkDataSource } from "./in-memory-bookmark-data-source";

describe(createInMemoryBookmarkDataSource, () => {
	test("should add and remove bookmarks without duplicates or mutating previous snapshots", () => {
		const dataSource = createInMemoryBookmarkDataSource();
		const initial = dataSource.readMany();
		const coffee = { title: "Coffee", productId: "1" };
		const tea = { title: "Tea", productId: "2" };

		dataSource.create(coffee);

		const first = dataSource.readMany();

		dataSource.create(coffee);
		expect(dataSource.readMany()).toBe(first);
		dataSource.create(tea);
		dataSource.remove("1");
		expect(initial).toStrictEqual([]);
		expect(first).toStrictEqual([coffee]);
		expect(dataSource.readMany()).toStrictEqual([tea]);
	});

	test("should notify subscribers only when bookmarks change and stop after unsubscribe", () => {
		const dataSource = createInMemoryBookmarkDataSource();
		let notifications = 0;

		const listener = () => {
			notifications += 1;
		};

		const unsubscribe = dataSource.subscribe(listener);
		const bookmark = { title: "Coffee", productId: "1" };

		dataSource.create(bookmark);
		dataSource.create(bookmark);
		dataSource.remove("missing");
		expect(notifications).toBe(1);
		dataSource.remove("1");
		expect(notifications).toBe(2);
		unsubscribe();
		dataSource.create(bookmark);
		expect(notifications).toBe(2);
	});
});
