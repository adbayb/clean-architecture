import { describe, expect, test, vi } from "vitest";
import { DomainError, failure, success, unwrap } from "../../../../shared/entities";
import type { ProductEntityGatewayBoundary } from "../../product/entities/product-entity";
import { ProductEntity } from "../../product/entities/product-entity";
import { GetProductsInteractor } from "./get-products-use-case";

const createProduct = (
	id: string,
	{ title, brand, price }: { title: string; brand: string | undefined; price: number },
) => {
	return unwrap(
		ProductEntity.create({
			id,
			title,
			brand,
			category: "drinks",
			createdAt: "2024-01-01T00:00:00.000Z",
			currency: "USD",
			price,
			thumbnail: "image",
		}),
	);
};

const setUp = (results: Awaited<ReturnType<ProductEntityGatewayBoundary["getMany"]>>) => {
	const gateway = {
		getMany: vi.fn().mockResolvedValue(results),
	} as unknown as ProductEntityGatewayBoundary;

	const presenter = { display: vi.fn() };

	return {
		interactor: new GetProductsInteractor({ productEntityGateway: gateway }, presenter),
		presenter,
	};
};

type Input = Parameters<GetProductsInteractor["execute"]>[0];

const getTitles = async (results: Parameters<typeof setUp>[0], input: Input) => {
	const { interactor, presenter } = setUp(results);

	await interactor.execute(input);

	const [output] = presenter.display.mock.lastCall as [
		{ payload: { products: { title: string }[] } },
	];

	return output.payload.products.map(({ title }) => {
		return title;
	});
};

describe(GetProductsInteractor, () => {
	const coffee = createProduct("1", { title: "Coffee", brand: "Acme", price: 20 });
	const tea = createProduct("2", { title: "Tea", brand: "Garden", price: 3 });
	const water = createProduct("3", { title: "Water", brand: undefined, price: 100 });

	test("should present products as output data and keep failures", async () => {
		const error = new DomainError("unavailable", "Unavailable");
		const { interactor, presenter } = setUp([success(coffee), failure(error)]);

		await interactor.execute({ query: "", sort: "default" });

		expect(presenter.display).toHaveBeenNthCalledWith(1, {
			payload: { status: "pending" },
			type: "success",
		});

		expect(presenter.display).toHaveBeenNthCalledWith(2, {
			payload: {
				failures: [error],
				products: [
					{
						id: "1",
						title: "Coffee",
						brand: "Acme",
						currency: "USD",
						price: 20,
						thumbnail: "image",
					},
				],
				status: "settled",
			},
			type: "success",
		});
	});

	test("should match title or brand without case or surrounding whitespace", async () => {
		const results = [success(coffee), success(tea)];

		await expect(
			getTitles(results, { query: " acME ", sort: "default" }),
		).resolves.toStrictEqual(["Coffee"]);

		await expect(getTitles(results, { query: "TEA", sort: "default" })).resolves.toStrictEqual([
			"Tea",
		]);
	});

	test("should return all products for an empty query and none for a missing match", async () => {
		const results = [success(coffee), success(tea)];

		await expect(getTitles(results, { query: " ", sort: "default" })).resolves.toHaveLength(2);

		await expect(
			getTitles(results, { query: "missing", sort: "default" }),
		).resolves.toStrictEqual([]);
	});

	test("should search products without a brand and with full case folding", async () => {
		const strasse = createProduct("4", { title: "Straße", brand: undefined, price: 1 });

		await expect(
			getTitles([success(water), success(strasse)], { query: "strasse", sort: "default" }),
		).resolves.toStrictEqual(["Straße"]);
	});

	test.each([
		["ascending", ["Tea", "Coffee", "Water"]],
		["descending", ["Water", "Coffee", "Tea"]],
		["default", ["Coffee", "Tea", "Water"]],
	] as const)("should sort by price: %s", async (sort, titles) => {
		await expect(
			getTitles([success(coffee), success(tea), success(water)], { query: "", sort }),
		).resolves.toStrictEqual(titles);
	});

	test("should only present the latest request when responses resolve out of order", async () => {
		const resolvers: ((results: Awaited<ReturnType<typeof getMany>>) => void)[] = [];

		const getMany = vi.fn().mockImplementation(async () => {
			return new Promise<Parameters<typeof setUp>[0]>((resolve) => {
				resolvers.push(resolve);
			});
		});

		const presenter = { display: vi.fn() };

		const interactor = new GetProductsInteractor(
			{ productEntityGateway: { getMany } },
			presenter,
		);

		const first = interactor.execute({ query: "coffee", sort: "default" });
		const second = interactor.execute({ query: "tea", sort: "default" });

		resolvers[1]?.([success(tea)]);
		resolvers[0]?.([success(coffee)]);
		await Promise.all([first, second]);

		const settled = presenter.display.mock.calls.filter(([{ payload }]) => {
			return (payload as { status: string }).status === "settled";
		});

		expect(settled).toStrictEqual([
			[
				{
					payload: {
						failures: [],
						products: [
							{
								id: "2",
								title: "Tea",
								brand: "Garden",
								currency: "USD",
								price: 3,
								thumbnail: "image",
							},
						],
						status: "settled",
					},
					type: "success",
				},
			],
		]);
	});

	test("should not present a response received after dispose", async () => {
		const { interactor, presenter } = setUp([success(coffee)]);
		const pending = interactor.execute({ query: "", sort: "default" });

		interactor.dispose();
		await pending;

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: { status: "pending" },
			type: "success",
		});
	});
});
