import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import {
	BookmarkEntityGatewayProvider,
	useBookmarkEntityGateway,
} from "./modules/bookmark/bookmark";
import { BookmarkEntityGateway } from "./modules/bookmark/bookmark/adapters/bookmark-entity-gateway";
import { BookmarkEntity } from "./modules/bookmark/bookmark/entities/bookmark-entity";
import type { BookmarkEntityGatewayBoundary } from "./modules/bookmark/bookmark/entities/bookmark-entity";
import { InMemoryBookmarkDataSource } from "./modules/bookmark/bookmark/frameworks/data-sources/in-memory-bookmark-data-source";
import { ToggleBookmarkInteractor } from "./modules/bookmark/toggle-bookmark/use-cases/toggle-bookmark-use-case";
import { unwrap } from "./shared/entities";

const getGateway = (gateways: BookmarkEntityGatewayBoundary[], index: number) => {
	const gateway = gateways[index];

	if (!gateway) {
		throw new Error("Expected bookmark consumer");
	}

	return gateway;
};

describe("bookmark synchronization", () => {
	test("should share bookmarks within a provider and isolate separate providers", async () => {
		const gateways: BookmarkEntityGatewayBoundary[] = [];

		const Consumer = () => {
			gateways.push(useBookmarkEntityGateway().entityGateway);

			return createElement("span");
		};

		renderToStaticMarkup(
			createElement(
				BookmarkEntityGatewayProvider,
				undefined,
				createElement(Consumer),
				createElement(Consumer),
			),
		);

		renderToStaticMarkup(
			createElement(BookmarkEntityGatewayProvider, undefined, createElement(Consumer)),
		);

		await getGateway(gateways, 0).create(
			unwrap(BookmarkEntity.create({ id: "1", title: "Coffee" })),
		);

		expect(unwrap(await getGateway(gateways, 1).get("1"))?.title).toBe("Coffee");
		expect(unwrap(await getGateway(gateways, 2).get("1"))).toBeUndefined();
	});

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
		const first = new ToggleBookmarkInteractor(gateway, firstPresenter);
		const second = new ToggleBookmarkInteractor(gateway, secondPresenter);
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
