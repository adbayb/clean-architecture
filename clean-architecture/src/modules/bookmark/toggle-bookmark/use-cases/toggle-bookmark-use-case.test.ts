import { describe, expect, test, vi } from "vitest";
import { DomainError, failure, success, unwrap } from "../../../../shared/entities";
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
		subscribe: vi.fn().mockReturnValue(vi.fn()),
	} as unknown as BookmarkEntityGatewayBoundary;
};

const createSubscription = () => {
	const listeners = new Set<() => void>();
	const unsubscribe = vi.fn<() => void>();

	return {
		notify: () => {
			listeners.forEach((listener) => {
				listener();
			});
		},
		subscribe: vi.fn((listener: () => void) => {
			listeners.add(listener);

			return unsubscribe;
		}),
		unsubscribe,
	};
};

const createDeferredGetMany = () => {
	const resolvers: ((results: Result<BookmarkEntity>[]) => void)[] = [];

	const getMany = async () => {
		return new Promise<Result<BookmarkEntity>[]>((resolve) => {
			resolvers.push(resolve);
		});
	};

	return { getMany, resolvers };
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

			await new ToggleBookmarkInteractor(
				{ bookmarkEntityGateway: gateway },
				presenter,
			).execute({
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

		await new ToggleBookmarkInteractor({ bookmarkEntityGateway: gateway }, presenter).execute({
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

		await new ToggleBookmarkInteractor({ bookmarkEntityGateway: gateway }, presenter).execute({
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

		await new ToggleBookmarkInteractor({ bookmarkEntityGateway: gateway }, presenter).execute({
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
		[
			"create",
			{ bookmarks: [], created: failure(new DomainError("unavailable", "Unavailable")) },
		],
		[
			"remove",
			{
				bookmarks: [entity],
				removed: failure(new DomainError("unavailable", "Unavailable")),
			},
		],
	])("should present a gateway failure on %s", async (_name, options) => {
		const presenter = { display: vi.fn() };

		await new ToggleBookmarkInteractor(
			{ bookmarkEntityGateway: createGateway(options) },
			presenter,
		).execute({
			...input,
			intent: "toggle",
		});

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: new DomainError("unavailable", "Unavailable"),
			type: "failure",
		});
	});

	test.each(["check", "toggle"] as const)(
		"should present an unreadable bookmark list as a failure on %s",
		async (intent) => {
			const error = new DomainError("unavailable", "Unavailable");

			const gateway = {
				...createGateway(),
				getMany: vi.fn().mockResolvedValue([failure(error)]),
			} as unknown as BookmarkEntityGatewayBoundary;

			const presenter = { display: vi.fn() };

			await new ToggleBookmarkInteractor(
				{ bookmarkEntityGateway: gateway },
				presenter,
			).execute({ ...input, intent });

			expect(gateway.create).not.toHaveBeenCalled();
			expect(gateway.remove).not.toHaveBeenCalled();

			expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
				payload: error,
				type: "failure",
			});
		},
	);

	test("should check the bookmark again after each change until disposed", async () => {
		const { notify, subscribe, unsubscribe } = createSubscription();
		const gateway = createGateway({ bookmarks: [entity] });

		vi.mocked(gateway.subscribe).mockImplementation(subscribe);

		const presenter = { display: vi.fn() };

		const interactor = new ToggleBookmarkInteractor(
			{ bookmarkEntityGateway: gateway },
			presenter,
		);

		await interactor.execute({ ...input, intent: "check" });
		vi.mocked(gateway.getMany).mockResolvedValue([]);
		notify();

		await vi.waitFor(() => {
			expect(presenter.display).toHaveBeenLastCalledWith({
				payload: { ...input, hasChanged: false, isBookmarked: false },
				type: "success",
			});
		});

		interactor.dispose();
		expect(unsubscribe).toHaveBeenCalledExactlyOnceWith();
		expect(subscribe).toHaveBeenCalledExactlyOnceWith(expect.any(Function));
	});

	test("should only present the watched bookmark when responses resolve out of order", async () => {
		const { getMany, resolvers } = createDeferredGetMany();
		const gateway = { ...createGateway(), getMany };
		const presenter = { display: vi.fn() };

		const interactor = new ToggleBookmarkInteractor(
			{ bookmarkEntityGateway: gateway },
			presenter,
		);

		const first = interactor.execute({ ...input, intent: "check" });
		const second = interactor.execute({ id: "2", title: "Coffee", intent: "check" });

		resolvers[1]?.([]);
		resolvers[0]?.([success(entity)]);
		await Promise.all([first, second]);

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: { id: "2", title: "Coffee", hasChanged: false, isBookmarked: false },
			type: "success",
		});
	});

	test("should only present the latest check of a bookmark", async () => {
		const { getMany, resolvers } = createDeferredGetMany();
		const gateway = { ...createGateway(), getMany };
		const presenter = { display: vi.fn() };

		const interactor = new ToggleBookmarkInteractor(
			{ bookmarkEntityGateway: gateway },
			presenter,
		);

		const first = interactor.execute({ ...input, intent: "check" });
		const second = interactor.execute({ ...input, intent: "check" });

		resolvers[1]?.([success(entity)]);
		resolvers[0]?.([]);
		await Promise.all([first, second]);

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: { ...input, hasChanged: false, isBookmarked: true },
			type: "success",
		});
	});

	test.each(["check", "toggle"] as const)(
		"should not present a %s finished after dispose",
		async (intent) => {
			const presenter = { display: vi.fn() };

			const interactor = new ToggleBookmarkInteractor(
				{ bookmarkEntityGateway: createGateway() },
				presenter,
			);

			const pending = interactor.execute({ ...input, intent });

			interactor.dispose();
			await pending;
			expect(presenter.display).not.toHaveBeenCalled();
		},
	);
});
