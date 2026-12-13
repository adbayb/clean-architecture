import { describe, expect, test, vi } from "vitest";
import { failure, success, unwrap } from "../../../../shared/entities";
import { BookmarkEntity } from "../../bookmark/entities/bookmark-entity";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities/bookmark-entity";
import { ViewBookmarksInteractor } from "./view-bookmarks-use-case";

describe(ViewBookmarksInteractor, () => {
	test("should present bookmarks as output data and keep failures", async () => {
		const error = new Error("Unavailable");
		const entity = unwrap(BookmarkEntity.create({ id: "1", title: "Coffee" }));

		const gateway = {
			getMany: vi.fn().mockResolvedValue([success(entity), failure(error)]),
		} as unknown as BookmarkEntityGatewayBoundary;

		const presenter = { display: vi.fn() };

		await new ViewBookmarksInteractor(gateway, presenter).execute();

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith([
			{ payload: { id: "1", title: "Coffee" }, type: "success" },
			{ payload: error, type: "failure" },
		]);
	});
});
