import { describe, expect, test, vi } from "vitest";
import { DomainError, failure, success } from "../../../../shared/entities";
import { ProductEntityGateway } from "./product-entity-gateway";

const dto = {
	id: "1",
	title: "Coffee",
	brand: undefined,
	category: "drinks",
	createdAt: "2024-01-01T00:00:00.000Z",
	currency: "USD",
	price: 12,
	thumbnail: "image",
};

const createDataSource = (overrides = {}) => {
	return {
		readMany: vi
			.fn()
			.mockResolvedValue([success(dto), success({ ...dto, id: "2", price: -1 })]),
		...overrides,
	};
};

describe(ProductEntityGateway, () => {
	test("should map data source records to entities and keep invalid ones as failures", async () => {
		const gateway = new ProductEntityGateway(createDataSource());
		const results = await gateway.getMany();

		const types = results.map(({ type }) => {
			return type;
		});

		expect(types).toStrictEqual(["success", "failure"]);
		expect(results).toHaveLength(2);
	});

	test("should forward data source failures", async () => {
		const error = new DomainError("unavailable", "Unavailable");

		const dataSource = createDataSource({
			readMany: vi.fn().mockResolvedValue([failure(error)]),
		});

		const gateway = new ProductEntityGateway(dataSource);

		await expect(gateway.getMany()).resolves.toStrictEqual([failure(error)]);
	});
});
