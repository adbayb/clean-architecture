/* oxlint-disable typescript/require-await -- In-memory fakes of an asynchronous contract. */
import { describe, expect, test, vi } from "vitest";
import { DomainError, failure, success, unwrap } from "../../../../shared/entities";
import type { Result } from "../../../../shared/entities";
import { BookmarkEntity } from "../../bookmark/entities/bookmark-entity";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities/bookmark-entity";
import { ToggleBookmarkInteractor } from "./toggle-bookmark-use-case";

const entity = unwrap(BookmarkEntity.create({ id: "1", title: "Tea" }));

/* A stateful fake: changes are visible to the next read, unless a result is given. */
const createGateway = ({
	bookmarks = [],
	created,
	removed,
}: {
	bookmarks?: BookmarkEntity[];
	created?: Result<BookmarkEntity>;
	removed?: Result<boolean>;
} = {}) => {
	let stored = [...bookmarks];

	const gateway = {
		create: vi.fn(async (bookmark: BookmarkEntity) => {
			if (created) {
				return created;
			}

			stored.push(bookmark);

			return success(bookmark);
		}),
		getMany: vi.fn(async (): Promise<Result<BookmarkEntity>[]> => {
			return stored.map((bookmark) => {
				return success(bookmark);
			});
		}),
		remove: vi.fn(async (id: string) => {
			if (removed) {
				return removed;
			}

			stored = stored.filter((bookmark) => {
				return bookmark.id.value !== id;
			});

			return success(true);
		}),
		subscribe: vi.fn((_listener: () => void) => {
			return vi.fn<() => void>();
		}),
	};

	return gateway satisfies BookmarkEntityGatewayBoundary;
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

	test("should apply overlapping toggles one after the other", async () => {
		const gateway = createGateway();
		const presenter = { display: vi.fn() };

		const interactor = new ToggleBookmarkInteractor(
			{ bookmarkEntityGateway: gateway },
			presenter,
		);

		await Promise.all([
			interactor.execute({ ...input, intent: "toggle" }),
			interactor.execute({ ...input, intent: "toggle" }),
		]);

		expect(gateway.create).toHaveBeenCalledExactlyOnceWith(expect.any(BookmarkEntity));
		expect(gateway.remove).toHaveBeenCalledExactlyOnceWith("1");

		expect(presenter.display).toHaveBeenLastCalledWith({
			payload: { ...input, hasChanged: true, isBookmarked: false },
			type: "success",
		});
	});

	test("should present the current state when a change is undone before it is answered", async () => {
		const gateway = createGateway();
		const presenter = { display: vi.fn() };

		gateway.create.mockImplementation(async (bookmark) => {
			// Created, then removed elsewhere before the response is received: nothing is stored.
			return success(bookmark);
		});

		await new ToggleBookmarkInteractor({ bookmarkEntityGateway: gateway }, presenter).execute({
			...input,
			intent: "toggle",
		});

		expect(presenter.display).toHaveBeenLastCalledWith({
			payload: { ...input, hasChanged: true, isBookmarked: false },
			type: "success",
		});
	});

	test("should present a successful change when the state cannot be read again", async () => {
		const gateway = createGateway();
		const presenter = { display: vi.fn() };

		gateway.getMany
			.mockResolvedValueOnce([])
			.mockResolvedValueOnce([failure(new DomainError("unavailable", "Unavailable"))]);

		await new ToggleBookmarkInteractor({ bookmarkEntityGateway: gateway }, presenter).execute({
			...input,
			intent: "toggle",
		});

		expect(presenter.display).toHaveBeenLastCalledWith({
			payload: { ...input, hasChanged: true, isBookmarked: true },
			type: "success",
		});
	});

	test("should find a readable bookmark next to an unreadable one", async () => {
		const gateway = createGateway();
		const presenter = { display: vi.fn() };

		gateway.getMany.mockResolvedValue([
			failure(new DomainError("invalid", "Malformed")),
			success(entity),
		]);

		await new ToggleBookmarkInteractor({ bookmarkEntityGateway: gateway }, presenter).execute({
			...input,
			intent: "check",
		});

		expect(presenter.display).toHaveBeenLastCalledWith({
			payload: { ...input, hasChanged: false, isBookmarked: true },
			type: "success",
		});
	});
});
