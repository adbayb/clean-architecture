import { describe, expect, test, vi } from "vitest";
import { DomainError, failure, success, unwrap } from "../../../../shared/entities";
import { BookmarkEntity } from "../entities/bookmark-entity";
import { BookmarkEntityGateway } from "./bookmark-entity-gateway";

const createDataSource = () => {
	return {
		create: vi.fn().mockResolvedValue(success({ id: "2", title: "Tea" })),
		delete: vi.fn().mockResolvedValue(success(true)),
		readMany: vi.fn().mockResolvedValue([success({ id: "1", title: "Coffee" })]),
		subscribe: vi.fn(),
	};
};

describe(BookmarkEntityGateway, () => {
	test("should map data source records to entities", async () => {
		const gateway = new BookmarkEntityGateway(createDataSource());
		const results = await gateway.getMany();

		const entities = results.map((result) => {
			return unwrap(result);
		});

		expect(
			entities.map(({ id, title }) => {
				return { id: id.value, title };
			}),
		).toStrictEqual([{ id: "1", title: "Coffee" }]);
	});

	test("should create and remove through its data source", async () => {
		const dataSource = createDataSource();
		const gateway = new BookmarkEntityGateway(dataSource);
		const entity = unwrap(BookmarkEntity.create({ id: "2", title: "Tea" }));

		await gateway.create(entity);
		await expect(gateway.remove("2")).resolves.toStrictEqual(success(true));
		expect(dataSource.create).toHaveBeenCalledExactlyOnceWith({ id: "2", title: "Tea" });
		expect(dataSource.delete).toHaveBeenCalledExactlyOnceWith("2");
	});

	test("should forward data source failures", async () => {
		const error = new DomainError("unavailable", "Unavailable");

		const gateway = new BookmarkEntityGateway({
			...createDataSource(),
			readMany: vi.fn().mockResolvedValue([failure(error)]),
		});

		await expect(gateway.getMany()).resolves.toStrictEqual([failure(error)]);
	});

	test("should subscribe through its data source", () => {
		const unsubscribe = vi.fn<() => void>();
		const listener = vi.fn<() => void>();
		const dataSource = createDataSource();

		dataSource.subscribe.mockReturnValue(unsubscribe);
		expect(new BookmarkEntityGateway(dataSource).subscribe(listener)).toBe(unsubscribe);
		expect(dataSource.subscribe).toHaveBeenCalledExactlyOnceWith(listener);
	});
});
