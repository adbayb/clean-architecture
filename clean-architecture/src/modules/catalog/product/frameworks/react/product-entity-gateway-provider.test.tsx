import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import {
	ProductEntityGatewayProvider,
	useProductEntityGateway,
} from "./product-entity-gateway-provider";

describe(ProductEntityGatewayProvider, () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test("should provide a gateway connected to the product data source", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({
				json: vi.fn().mockResolvedValue({ products: [] }),
				ok: true,
			}),
		);

		const getProducts: (() => Promise<unknown>)[] = [];

		const Consumer = () => {
			const { entityGateway } = useProductEntityGateway();

			getProducts.push(async () => {
				return entityGateway.getMany();
			});

			return <span />;
		};

		renderToStaticMarkup(
			<ProductEntityGatewayProvider>
				<Consumer />
			</ProductEntityGatewayProvider>,
		);

		await expect(
			Promise.all(
				getProducts.map(async (get) => {
					return get();
				}),
			),
		).resolves.toStrictEqual([[]]);

		expect(fetch).toHaveBeenCalledWith(
			"https://dummyjson.com/products/?limit=0",
			expect.objectContaining({ method: "GET" }),
		);
	});
});
