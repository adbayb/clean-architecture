import { UseCaseInteractor } from "../../../../shared/use-cases";
import type { UseCaseInputData, UseCaseOutputData } from "../../../../shared/use-cases";
import type {
	ProductEntity,
	ProductEntityGatewayBoundary,
} from "../../product/entities/product-entity";

export type GetProductsInputData = UseCaseInputData<{
	query: string;
	sort: "ascending" | "default" | "descending";
}>;

export type GetProductsOutputData = UseCaseOutputData<{
	id: string;
	title: string;
	brand: string | undefined;
	price: number;
	thumbnail: string;
}>[];

export class GetProductsInteractor extends UseCaseInteractor<
	GetProductsInputData,
	GetProductsOutputData,
	ProductEntityGatewayBoundary
> {
	/*
	 * Each change of the search query or sort runs the use case again, and responses can resolve out
	 * of order: only the latest request may present, so an older response never overwrites it.
	 */
	private latestRequest = 0;

	public async execute({ query, sort }: GetProductsInputData) {
		this.latestRequest += 1;

		const request = this.latestRequest;
		const results = await this.entityGateway.getMany();

		if (request !== this.latestRequest) {
			return;
		}

		const searchTerm = query.trim().toLowerCase();
		const products: ProductEntity[] = [];
		const failures: GetProductsOutputData = [];

		results.forEach(({ payload, type }) => {
			if (type === "failure") {
				failures.push({ payload, type: "failure" });
			} else if (this.matches(payload, searchTerm)) {
				products.push(payload);
			}
		});

		const presenterInput: GetProductsOutputData = [
			...this.sort(products, sort).map((product) => {
				return {
					payload: {
						id: product.id.value,
						title: product.title,
						brand: product.brand,
						price: product.price.value,
						thumbnail: product.thumbnail,
					},
					type: "success" as const,
				};
			}),
			...failures,
		];

		this.presenter.display(presenterInput);
	}

	private matches({ title, brand }: ProductEntity, searchTerm: string) {
		return (
			title.toLocaleUpperCase().toLowerCase().includes(searchTerm) ||
			brand?.toLowerCase().includes(searchTerm) === true
		);
	}

	private sort(products: ProductEntity[], sort: GetProductsInputData["sort"]) {
		if (sort === "default") {
			return products;
		}

		return products.toSorted((first, second) => {
			return sort === "ascending"
				? first.price.value - second.price.value
				: second.price.value - first.price.value;
		});
	}
}
