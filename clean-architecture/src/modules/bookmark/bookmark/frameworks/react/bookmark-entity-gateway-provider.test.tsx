import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { unwrap } from "../../../../../shared/entities";
import { BookmarkEntity } from "../../entities/bookmark-entity";
import type { BookmarkEntityGatewayBoundary } from "../../entities/bookmark-entity";
import {
	BookmarkEntityGatewayProvider,
	useBookmarkEntityGateway,
} from "./bookmark-entity-gateway-provider";

const getGateway = (gateways: BookmarkEntityGatewayBoundary[], index: number) => {
	const gateway = gateways[index];

	if (!gateway) {
		throw new Error("Expected bookmark consumer");
	}

	return gateway;
};

describe(BookmarkEntityGatewayProvider, () => {
	test("should share bookmarks within a provider and isolate separate providers", async () => {
		const gateways: BookmarkEntityGatewayBoundary[] = [];

		const Consumer = () => {
			gateways.push(useBookmarkEntityGateway().entityGateway);

			return <span />;
		};

		renderToStaticMarkup(
			<BookmarkEntityGatewayProvider>
				<Consumer />
				<Consumer />
			</BookmarkEntityGatewayProvider>,
		);

		renderToStaticMarkup(
			<BookmarkEntityGatewayProvider>
				<Consumer />
			</BookmarkEntityGatewayProvider>,
		);

		await getGateway(gateways, 0).create(
			unwrap(BookmarkEntity.create({ id: "1", title: "Coffee" })),
		);

		expect(unwrap(await getGateway(gateways, 1).get("1"))?.title).toBe("Coffee");
		expect(unwrap(await getGateway(gateways, 2).get("1"))).toBeUndefined();
	});
});
