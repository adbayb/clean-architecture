import { describe, expect, test } from "vitest";
import type { Bookmark } from "../../bookmark/entities";
import { createViewBookmarksInteractor } from "../use-cases/view-bookmarks";
import { createViewBookmarksController } from "./view-bookmarks-controller";
import { createViewBookmarksPresenter } from "./view-bookmarks-presenter";

describe(createViewBookmarksController, () => {
	test("should present stable snapshots and update them when bookmarks change", () => {
		let bookmarks: readonly Bookmark[] = [];
		let viewModel: readonly Bookmark[] = [];

		const gateway = {
			getMany() {
				return bookmarks;
			},
		};

		const presenter = createViewBookmarksPresenter((output) => {
			viewModel = output;
		});

		const controller = createViewBookmarksController(
			createViewBookmarksInteractor(gateway, presenter),
		);

		controller.execute();

		const initial = viewModel;

		controller.execute();
		expect(viewModel).toBe(initial);
		bookmarks = [{ title: "Coffee", productId: "1" }];
		controller.execute();
		expect(viewModel).toStrictEqual(bookmarks);
		expect(viewModel).not.toBe(initial);
		expect(initial).toStrictEqual([]);
	});
});
