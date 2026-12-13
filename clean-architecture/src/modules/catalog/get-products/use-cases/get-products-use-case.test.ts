import { describe, expect, test, vi } from "vitest";
import { failure, success, unwrap } from "../../../../shared/entities";
import type { ProductEntityGatewayBoundary } from "../../product/entities/product-entity";
import { ProductEntity } from "../../product/entities/product-entity";
import { GetProductsInteractor } from "./get-products-use-case";

describe(GetProductsInteractor, () => {
	test("should present products as output data and keep failures", async () => {
		const error = new Error("Unavailable");

		const entity = unwrap(
			ProductEntity.create({
				id: "1",
				title: "Coffee",
				brand: "Acme",
				category: "drinks",
				createdAt: "2024-01-01T00:00:00.000Z",
				price: 12,
				thumbnail: "image",
			}),
		);

		const gateway = {
			getMany: vi.fn().mockResolvedValue([success(entity), failure(error)]),
		} as unknown as ProductEntityGatewayBoundary;

		const presenter = { display: vi.fn() };

		await new GetProductsInteractor(gateway, presenter).execute();

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith([
			{
				payload: { id: "1", title: "Coffee", brand: "Acme", price: 12, thumbnail: "image" },
				type: "success",
			},
			{ payload: error, type: "failure" },
		]);
	});
});
