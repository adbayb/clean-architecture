import { describe, expect, test, vi } from "vitest";
import { DomainError, failure, success, unwrap } from "../../../../shared/entities";
import type { Result } from "../../../../shared/entities";
import { BookmarkEntity } from "../../bookmark/entities/bookmark-entity";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities/bookmark-entity";
import { ViewBookmarksInteractor } from "./view-bookmarks-use-case";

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

describe(ViewBookmarksInteractor, () => {
	test("should present bookmarks as output data and keep failures", async () => {
		const error = new DomainError("unavailable", "Unavailable");
		const entity = unwrap(BookmarkEntity.create({ id: "1", title: "Coffee" }));

		const gateway = {
			getMany: vi.fn().mockResolvedValue([success(entity), failure(error)]),
			subscribe: vi.fn().mockReturnValue(vi.fn()),
		} as unknown as BookmarkEntityGatewayBoundary;

		const presenter = { display: vi.fn() };

		await new ViewBookmarksInteractor({ bookmarkEntityGateway: gateway }, presenter).execute();

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith([
			{ payload: { id: "1", title: "Coffee" }, type: "success" },
			{ payload: error, type: "failure" },
		]);
	});

	test("should present the bookmarks again after each change until disposed", async () => {
		const { notify, subscribe, unsubscribe } = createSubscription();
		const entity = unwrap(BookmarkEntity.create({ id: "1", title: "Coffee" }));

		const gateway = {
			getMany: vi.fn().mockResolvedValue([success(entity)]),
			subscribe,
		} as unknown as BookmarkEntityGatewayBoundary;

		const presenter = { display: vi.fn() };

		const interactor = new ViewBookmarksInteractor(
			{ bookmarkEntityGateway: gateway },
			presenter,
		);

		await interactor.execute();
		await interactor.execute();
		notify();

		await vi.waitFor(() => {
			expect(presenter.display).toHaveBeenCalledTimes(3);
		});

		interactor.dispose();
		expect(subscribe).toHaveBeenCalledExactlyOnceWith(expect.any(Function));
		expect(unsubscribe).toHaveBeenCalledExactlyOnceWith();
	});

	test("should drop outdated responses, and any response after dispose", async () => {
		const resolvers: ((results: Result<BookmarkEntity>[]) => void)[] = [];

		const gateway = {
			getMany: async () => {
				return new Promise<Result<BookmarkEntity>[]>((resolve) => {
					resolvers.push(resolve);
				});
			},
			subscribe: vi.fn().mockReturnValue(vi.fn()),
		} as unknown as BookmarkEntityGatewayBoundary;

		const presenter = { display: vi.fn() };

		const interactor = new ViewBookmarksInteractor(
			{ bookmarkEntityGateway: gateway },
			presenter,
		);

		const entity = unwrap(BookmarkEntity.create({ id: "1", title: "Coffee" }));
		const outdated = interactor.execute();
		const latest = interactor.execute();

		resolvers[1]?.([]);
		resolvers[0]?.([success(entity)]);
		await Promise.all([outdated, latest]);
		expect(presenter.display).toHaveBeenCalledExactlyOnceWith([]);

		const disposed = interactor.execute();

		interactor.dispose();
		resolvers[2]?.([success(entity)]);
		await disposed;
		expect(presenter.display).toHaveBeenCalledExactlyOnceWith([]);
	});
});
