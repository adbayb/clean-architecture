import { describe, expect, test, vi } from "vitest";
import { BookmarkEntityGateway, InMemoryBookmarkDataSource } from "./modules/bookmark";
import { ToggleBookmarkInteractor } from "./modules/bookmark/toggle-bookmark/use-cases/toggle-bookmark-use-case";

describe("bookmark synchronization", () => {
	test("should preserve overlapping presses from different views", async () => {
		const source = new InMemoryBookmarkDataSource();
		const create = source.create.bind(source);
		let release: (() => void) | undefined;

		vi.spyOn(source, "create").mockImplementation(async (record) => {
			await new Promise<void>((resolve) => {
				release = resolve;
			});

			return create(record);
		});

		const gateway = new BookmarkEntityGateway(source);
		const firstPresenter = { display: vi.fn() };
		const secondPresenter = { display: vi.fn() };

		const first = new ToggleBookmarkInteractor(
			{ bookmarkEntityGateway: gateway },
			firstPresenter,
		);

		const second = new ToggleBookmarkInteractor(
			{ bookmarkEntityGateway: gateway },
			secondPresenter,
		);

		const input = { id: "1", title: "Coffee", intent: "toggle" } as const;
		const firstPress = first.execute(input);

		await vi.waitFor(() => {
			expect(release).toBeDefined();
		});

		const secondPress = second.execute(input);

		release?.();
		await Promise.all([firstPress, secondPress]);

		await expect(gateway.get("1")).resolves.toMatchObject({
			payload: undefined,
			type: "success",
		});

		await vi.waitFor(() => {
			expect(firstPresenter.display).toHaveBeenLastCalledWith({
				payload: { id: "1", title: "Coffee", hasChanged: false, isBookmarked: false },
				type: "success",
			});
		});

		expect(secondPresenter.display).toHaveBeenLastCalledWith({
			payload: { id: "1", title: "Coffee", hasChanged: true, isBookmarked: false },
			type: "success",
		});

		first.dispose();
		second.dispose();
	});
});
