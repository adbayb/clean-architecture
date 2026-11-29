import { describe, expect, test, vi } from "vitest";
import { createInMemoryBookmarkDataSource } from "./in-memory-bookmark-data-source";

const once = 1;

describe(createInMemoryBookmarkDataSource, () => {
	test("should create, read and delete records and notify subscribers of changes only", async () => {
		const dataSource = createInMemoryBookmarkDataSource();
		const listener = vi.fn<() => void>();
		const unsubscribe = dataSource.subscribe(listener);

		await dataSource.create({ id: "1", title: "Coffee" });
		await dataSource.create({ id: "1", title: "Coffee" });
		expect(listener).toHaveBeenCalledTimes(once);

		await expect(dataSource.readMany()).resolves.toMatchObject({
			payload: [{ id: "1", title: "Coffee" }],
			type: "success",
		});

		await expect(dataSource.delete("missing")).resolves.toMatchObject({ payload: false });
		expect(listener).toHaveBeenCalledTimes(once);
		await expect(dataSource.delete("1")).resolves.toMatchObject({ payload: true });
		expect(listener).toHaveBeenCalledTimes(2);
		unsubscribe();
		await dataSource.create({ id: "2", title: "Tea" });
		expect(listener).toHaveBeenCalledTimes(2);
	});

	test("should fail to create an incomplete record or read a missing one", async () => {
		const dataSource = createInMemoryBookmarkDataSource();

		await expect(dataSource.create({ id: "1" })).resolves.toMatchObject({ type: "failure" });
		await expect(dataSource.read("1")).resolves.toMatchObject({ type: "failure" });
	});
});
