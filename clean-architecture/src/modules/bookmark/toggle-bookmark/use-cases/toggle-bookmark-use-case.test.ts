import { describe, expect, test, vi } from "vitest";
import { failure, success, unwrap } from "../../../../shared/entities";
import type { Result } from "../../../../shared/entities";
import { BookmarkEntity } from "../../bookmark/entities/bookmark-entity";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities/bookmark-entity";
import { ToggleBookmarkInteractor } from "./toggle-bookmark-use-case";

const entity = unwrap(BookmarkEntity.create({ id: "1", title: "Tea" }));

const createGateway = ({
	bookmarks = [] as BookmarkEntity[],
	created = success(entity) as Result<BookmarkEntity>,
	removed = success(true) as Result<boolean>,
} = {}) => {
	return {
		create: vi.fn().mockResolvedValue(created),
		getMany: vi.fn().mockResolvedValue(
			bookmarks.map((bookmark) => {
				return success(bookmark);
			}),
		),
		remove: vi.fn().mockResolvedValue(removed),
		toEntity(input: { id: string; title: string }) {
			return BookmarkEntity.create(input);
		},
	} as unknown as BookmarkEntityGatewayBoundary;
};

const input = { id: "1", title: "Tea" } as const;

describe(ToggleBookmarkInteractor, () => {
	test.each([
		["bookmarked", [entity], true],
		["not bookmarked", [], false],
	])(
		"should report a %s product without changing it on check",
		async (_name, bookmarks, isBookmarked) => {
			const gateway = createGateway({ bookmarks });
			const presenter = { display: vi.fn() };

			await new ToggleBookmarkInteractor(gateway, presenter).execute({
				...input,
				intent: "check",
			});

			expect(gateway.create).not.toHaveBeenCalled();
			expect(gateway.remove).not.toHaveBeenCalled();

			expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
				payload: { ...input, hasChanged: false, isBookmarked },
				type: "success",
			});
		},
	);

	test("should bookmark a product that is not bookmarked", async () => {
		const gateway = createGateway();
		const presenter = { display: vi.fn() };

		await new ToggleBookmarkInteractor(gateway, presenter).execute({
			...input,
			intent: "toggle",
		});

		expect(gateway.create).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({ title: "Tea" }),
		);

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: { ...input, hasChanged: true, isBookmarked: true },
			type: "success",
		});
	});

	test("should remove a bookmarked product", async () => {
		const gateway = createGateway({ bookmarks: [entity] });
		const presenter = { display: vi.fn() };

		await new ToggleBookmarkInteractor(gateway, presenter).execute({
			...input,
			intent: "toggle",
		});

		expect(gateway.remove).toHaveBeenCalledExactlyOnceWith("1");

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: { ...input, hasChanged: true, isBookmarked: false },
			type: "success",
		});
	});

	test("should present an invalid bookmark as a failure without creating it", async () => {
		const gateway = createGateway();
		const presenter = { display: vi.fn() };

		await new ToggleBookmarkInteractor(gateway, presenter).execute({
			id: "1",
			title: "",
			intent: "toggle",
		});

		expect(gateway.create).not.toHaveBeenCalled();

		expect(presenter.display).toHaveBeenCalledWith(
			expect.objectContaining({ type: "failure" }),
		);
	});

	test.each([
		["create", { bookmarks: [], created: failure(new Error("Unavailable")) }],
		["remove", { bookmarks: [entity], removed: failure(new Error("Unavailable")) }],
	])("should present a gateway failure on %s", async (_name, options) => {
		const presenter = { display: vi.fn() };

		await new ToggleBookmarkInteractor(createGateway(options), presenter).execute({
			...input,
			intent: "toggle",
		});

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: new Error("Unavailable"),
			type: "failure",
		});
	});

	test.each(["check", "toggle"] as const)(
		"should present an unreadable bookmark list as a failure on %s",
		async (intent) => {
			const error = new Error("Unavailable");

			const gateway = {
				...createGateway(),
				getMany: vi.fn().mockResolvedValue([failure(error)]),
			} as unknown as BookmarkEntityGatewayBoundary;

			const presenter = { display: vi.fn() };

			await new ToggleBookmarkInteractor(gateway, presenter).execute({ ...input, intent });
			expect(gateway.create).not.toHaveBeenCalled();
			expect(gateway.remove).not.toHaveBeenCalled();

			expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
				payload: error,
				type: "failure",
			});
		},
	);
});
