import { describe, expect, test, vi } from "vitest";
import { DomainError, failure, success, unwrap } from "../../../../shared/entities";
import { BookmarkEntity } from "../entities/bookmark-entity";
import { BookmarkEntityGateway } from "./bookmark-entity-gateway";

const createDataSource = () => {
	return {
		create: vi.fn().mockResolvedValue(success({ id: "2", title: "Tea" })),
		delete: vi.fn().mockResolvedValue(success(true)),
		read: vi.fn().mockResolvedValue(success({ id: "1", title: "Coffee" })),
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

	test("should map the requested record and preserve absence or failure", async () => {
		const dataSource = createDataSource();
		const gateway = new BookmarkEntityGateway(dataSource);

		expect(unwrap(await gateway.get("1"))?.title).toBe("Coffee");
		expect(dataSource.read).toHaveBeenCalledWith("1");
		dataSource.read.mockResolvedValueOnce(success(undefined));
		await expect(gateway.get("missing")).resolves.toStrictEqual(success(undefined));

		const error = new DomainError("unavailable", "Unavailable");

		dataSource.read.mockResolvedValueOnce(failure(error));
		await expect(gateway.get("1")).resolves.toStrictEqual(failure(error));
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

	test("should serialize actions for the same bookmark and allow other bookmarks", async () => {
		const gateway = new BookmarkEntityGateway(createDataSource());
		const events: string[] = [];
		let release: (() => void) | undefined;

		const first = gateway.runExclusive("1", async () => {
			events.push("first");

			await new Promise<void>((resolve) => {
				release = resolve;
			});
		});

		await vi.waitFor(() => {
			expect(release).toBeDefined();
		});

		const second = gateway.runExclusive("1", async () => {
			await Promise.resolve();
			events.push("second");
		});

		const other = gateway.runExclusive("2", async () => {
			await Promise.resolve();
			events.push("other");
		});

		await other;
		expect(events).toStrictEqual(["first", "other"]);
		release?.();
		await Promise.all([first, second]);
		expect(events).toStrictEqual(["first", "other", "second"]);
	});

	test("should release the bookmark after an action fails", async () => {
		const gateway = new BookmarkEntityGateway(createDataSource());

		const first = gateway.runExclusive("1", async () => {
			await Promise.resolve();

			throw new Error("failed");
		});

		const next = vi.fn().mockResolvedValue(undefined);
		const second = gateway.runExclusive("1", next);

		await expect(first).rejects.toThrow("failed");
		await second;
		expect(next).toHaveBeenCalledExactlyOnceWith();
	});
});
