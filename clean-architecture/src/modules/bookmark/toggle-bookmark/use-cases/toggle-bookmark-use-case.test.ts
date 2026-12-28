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
	let stored = [...bookmarks];
	let pending = Promise.resolve();

	return {
		create: vi.fn().mockImplementation(() => {
			if (created.type === "success") {
				stored = [...stored, created.payload];
			}

			return created;
		}),
		get: vi.fn().mockImplementation((id: string) => {
			return success(
				stored.find((bookmark) => {
					return bookmark.id.value === id;
				}),
			);
		}),
		getMany: vi.fn().mockResolvedValue(
			bookmarks.map((bookmark) => {
				return success(bookmark);
			}),
		),
		remove: vi.fn().mockImplementation((id: string) => {
			if (removed.type === "success") {
				stored = stored.filter((bookmark) => {
					return bookmark.id.value !== id;
				});
			}

			return removed;
		}),
		runExclusive: vi.fn(async (_id: string, action: () => Promise<void>) => {
			const previous = pending;
			let release: (() => void) | undefined;

			pending = new Promise<void>((resolve) => {
				release = resolve;
			});

			try {
				await previous;
				await action();
			} finally {
				release?.();
			}
		}),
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

const createDeferredGet = () => {
	const resolvers: ((result: Result<BookmarkEntity | undefined>) => void)[] = [];

	const get = async () => {
		return new Promise<Result<BookmarkEntity | undefined>>((resolve) => {
			resolvers.push(resolve);
		});
	};

	return { get, resolvers };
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

			expect(presenter.display).toHaveBeenLastCalledWith({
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

		await new ToggleBookmarkInteractor(createGateway(options), presenter).execute({
			...input,
			intent: "toggle",
		});

		expect(presenter.display).toHaveBeenLastCalledWith({
			payload: new DomainError("unavailable", "Unavailable"),
			type: "failure",
		});
	});

	test.each([
		["create", undefined, [], false],
		["remove", entity, [entity], true],
	] as const)(
		"should present a %s failure when a notification supersedes the follow-up read",
		async (_operation, existing, bookmarks, isBookmarked) => {
			const error = new DomainError("unavailable", "Unavailable");
			const { notify, subscribe } = createSubscription();

			const gateway = createGateway({
				bookmarks: [...bookmarks],
				created: failure(error),
				removed: failure(error),
			});

			let finishRead: ((result: Result<BookmarkEntity | undefined>) => void) | undefined;

			vi.mocked(gateway.subscribe).mockImplementation(subscribe);

			vi.mocked(gateway.get)
				.mockResolvedValueOnce(success(existing))
				.mockImplementationOnce(async () => {
					return new Promise((resolve) => {
						finishRead = resolve;
					});
				})
				.mockResolvedValue(success(existing));

			const presenter = { display: vi.fn() };
			const interactor = new ToggleBookmarkInteractor(gateway, presenter);
			const pending = interactor.execute({ ...input, intent: "toggle" });

			await vi.waitFor(() => {
				expect(finishRead).toBeDefined();
			});

			notify();

			await vi.waitFor(() => {
				expect(presenter.display).toHaveBeenCalledWith({
					payload: { ...input, hasChanged: false, isBookmarked },
					type: "success",
				});
			});

			finishRead?.(success(existing));
			await pending;
			expect(presenter.display).toHaveBeenLastCalledWith(failure(error));
			interactor.dispose();
		},
	);

	test("should execute overlapping toggles in order", async () => {
		let stored: BookmarkEntity | undefined;
		let finishCreate: (() => void) | undefined;

		const gateway = {
			...createGateway(),
			create: vi.fn(async (bookmark: BookmarkEntity) => {
				await new Promise<void>((resolve) => {
					finishCreate = resolve;
				});

				stored = bookmark;

				return success(bookmark);
			}),
			get: vi.fn(async () => {
				await Promise.resolve();

				return success(stored);
			}),
			remove: vi.fn(async () => {
				await Promise.resolve();
				stored = undefined;

				return success(true);
			}),
		};

		const presenter = { display: vi.fn() };
		const interactor = new ToggleBookmarkInteractor(gateway, presenter);
		const first = interactor.execute({ ...input, intent: "toggle" });

		await vi.waitFor(() => {
			expect(finishCreate).toBeDefined();
		});

		const second = interactor.execute({ ...input, intent: "toggle" });

		finishCreate?.();
		await Promise.all([first, second]);
		expect(stored).toBeUndefined();
		expect(gateway.remove).toHaveBeenCalledExactlyOnceWith("1");

		expect(presenter.display).toHaveBeenLastCalledWith({
			payload: { ...input, hasChanged: true, isBookmarked: false },
			type: "success",
		});
	});

	test("should show the latest stored state after a slow save", async () => {
		let finishCreate: (() => void) | undefined;

		const gateway = {
			...createGateway(),
			create: vi.fn(async () => {
				await new Promise<void>((resolve) => {
					finishCreate = resolve;
				});

				return success(entity);
			}),
		};

		const presenter = { display: vi.fn() };
		const interactor = new ToggleBookmarkInteractor(gateway, presenter);
		const pending = interactor.execute({ ...input, intent: "toggle" });

		await vi.waitFor(() => {
			expect(finishCreate).toBeDefined();
		});

		finishCreate?.();
		await pending;

		expect(presenter.display).toHaveBeenLastCalledWith({
			payload: { ...input, hasChanged: true, isBookmarked: false },
			type: "success",
		});
	});

	test("should toggle a readable bookmark when another record is unreadable", async () => {
		const gateway = createGateway();

		vi.mocked(gateway.getMany).mockResolvedValue([
			failure(new DomainError("invalid", "Bad record")),
		]);

		const presenter = { display: vi.fn() };

		await new ToggleBookmarkInteractor(gateway, presenter).execute({
			...input,
			intent: "toggle",
		});

		expect(gateway.create).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({ title: "Tea" }),
		);

		expect(presenter.display).toHaveBeenLastCalledWith({
			payload: { ...input, hasChanged: true, isBookmarked: true },
			type: "success",
		});
	});

	test("should retain the known bookmark state when removal and the follow-up read fail", async () => {
		const gateway = createGateway({
			bookmarks: [entity],
			removed: failure(new DomainError("unavailable", "Unavailable")),
		});

		vi.mocked(gateway.get)
			.mockResolvedValueOnce(success(entity))
			.mockResolvedValueOnce(failure(new DomainError("unavailable", "Unavailable")));

		const presenter = { display: vi.fn() };

		await new ToggleBookmarkInteractor(gateway, presenter).execute({
			...input,
			intent: "toggle",
		});

		expect(presenter.display).toHaveBeenNthCalledWith(1, {
			payload: { ...input, hasChanged: false, isBookmarked: true },
			type: "success",
		});

		expect(presenter.display).toHaveBeenLastCalledWith({
			payload: new DomainError("unavailable", "Unavailable"),
			type: "failure",
		});
	});

	test.each(["check", "toggle"] as const)(
		"should present an unreadable bookmark as a failure on %s",
		async (intent) => {
			const error = new DomainError("unavailable", "Unavailable");

			const gateway = {
				...createGateway(),
				get: vi.fn().mockResolvedValue(failure(error)),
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

	test("should check the bookmark again after each change until disposed", async () => {
		const { notify, subscribe, unsubscribe } = createSubscription();
		const gateway = createGateway({ bookmarks: [entity] });

		vi.mocked(gateway.subscribe).mockImplementation(subscribe);

		const presenter = { display: vi.fn() };
		const interactor = new ToggleBookmarkInteractor(gateway, presenter);

		await interactor.execute({ ...input, intent: "check" });
		vi.mocked(gateway.get).mockResolvedValue(success(undefined));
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
		const { get, resolvers } = createDeferredGet();
		const gateway = { ...createGateway(), get };
		const presenter = { display: vi.fn() };
		const interactor = new ToggleBookmarkInteractor(gateway, presenter);
		const first = interactor.execute({ ...input, intent: "check" });
		const second = interactor.execute({ id: "2", title: "Coffee", intent: "check" });

		resolvers[1]?.(success(undefined));
		resolvers[0]?.(success(entity));
		await Promise.all([first, second]);

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: { id: "2", title: "Coffee", hasChanged: false, isBookmarked: false },
			type: "success",
		});
	});

	test("should only present the latest check of a bookmark", async () => {
		const { get, resolvers } = createDeferredGet();
		const gateway = { ...createGateway(), get };
		const presenter = { display: vi.fn() };
		const interactor = new ToggleBookmarkInteractor(gateway, presenter);
		const first = interactor.execute({ ...input, intent: "check" });
		const second = interactor.execute({ ...input, intent: "check" });

		resolvers[1]?.(success(entity));
		resolvers[0]?.(success(undefined));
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
			const interactor = new ToggleBookmarkInteractor(createGateway(), presenter);
			const pending = interactor.execute({ ...input, intent });

			interactor.dispose();
			await pending;
			expect(presenter.display).not.toHaveBeenCalled();
		},
	);
});
