import { describe, expect, test, vi } from "vitest";
import { failure, success, unwrap } from "../../../../shared/entities";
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
		const error = new Error("Unavailable");
		const entity = unwrap(BookmarkEntity.create({ id: "1", title: "Coffee" }));

		const gateway = {
			getMany: vi.fn().mockResolvedValue([success(entity), failure(error)]),
			subscribe: vi.fn().mockReturnValue(vi.fn()),
		} as unknown as BookmarkEntityGatewayBoundary;

		const presenter = { display: vi.fn() };

		await new ViewBookmarksInteractor(gateway, presenter).execute();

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
		const interactor = new ViewBookmarksInteractor(gateway, presenter);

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
});
