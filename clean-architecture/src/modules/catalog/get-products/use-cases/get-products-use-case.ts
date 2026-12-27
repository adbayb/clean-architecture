import type { DomainError } from "../../../../shared/entities";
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

export type GetProductsOutputData = UseCaseOutputData<
	| {
			failures: DomainError[];
			products: {
				id: string;
				title: string;
				brand: string | undefined;
				currency: string;
				price: number;
				thumbnail: string;
			}[];
			status: "settled";
	  }
	| { status: "pending" }
>;

export class GetProductsInteractor extends UseCaseInteractor<
	GetProductsInputData,
	GetProductsOutputData,
	{ productEntityGateway: ProductEntityGatewayBoundary }
> {
	/*
	 * Each change of the search query or sort runs the use case again, and responses can resolve out
	 * of order: only the latest request may present, so an older response never overwrites it.
	 */
	private latestRequest = 0;

	public override dispose() {
		this.latestRequest += 1;
	}

	public async execute({ query, sort }: GetProductsInputData) {
		this.latestRequest += 1;

		const request = this.latestRequest;

		this.presenter.display({ payload: { status: "pending" }, type: "success" });

		const results = await this.dependencies.productEntityGateway.getMany();

		if (request !== this.latestRequest) {
			return;
		}

		const searchTerm = query.trim().toUpperCase();
		const matchingProducts: ProductEntity[] = [];
		const failures: DomainError[] = [];

		results.forEach(({ payload, type }) => {
			if (type === "failure") {
				failures.push(payload);
			} else if (this.matches(payload, searchTerm)) {
				matchingProducts.push(payload);
			}
		});

		this.presenter.display({
			payload: {
				failures,
				products: this.sort(matchingProducts, sort).map((product) => {
					return {
						id: product.id.value,
						title: product.title,
						brand: product.brand,
						currency: product.currency,
						price: product.price.value,
						thumbnail: product.thumbnail,
					};
				}),
				status: "settled",
			},
			type: "success",
		});
	}

	/* Uppercase folds case more completely than lowercase: "strasse" also finds "Straße". */
	private matches({ title, brand = "" }: ProductEntity, searchTerm: string) {
		return [title, brand].some((text) => {
			return text.toUpperCase().includes(searchTerm);
		});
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
