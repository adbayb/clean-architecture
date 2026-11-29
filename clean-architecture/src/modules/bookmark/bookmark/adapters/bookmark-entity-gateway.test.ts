import { describe, expect, test, vi } from "vitest";
import { createBookmarkEntityGateway } from "./bookmark-entity-gateway";

describe(createBookmarkEntityGateway, () => {
	test("should delegate bookmark operations and subscriptions to its data source", () => {
		const bookmark = { title: "Coffee", productId: "1" };
		const unsubscribe = vi.fn<() => void>();

		const dataSource = {
			create: vi.fn(),
			readMany: vi.fn(() => {
				return [bookmark];
			}),
			remove: vi.fn(),
			subscribe: vi.fn(() => {
				return unsubscribe;
			}),
		};

		const gateway = createBookmarkEntityGateway(dataSource);
		const listener = vi.fn<() => void>();

		gateway.create(bookmark);
		expect(gateway.getMany()).toStrictEqual([bookmark]);
		gateway.remove("1");
		expect(gateway.subscribe(listener)).toBe(unsubscribe);
		expect(dataSource.create).toHaveBeenCalledExactlyOnceWith(bookmark);
		expect(dataSource.remove).toHaveBeenCalledExactlyOnceWith("1");
		expect(dataSource.subscribe).toHaveBeenCalledExactlyOnceWith(listener);
	});
});
