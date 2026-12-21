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
	failures: Error[];
	/** Whether a request is pending: the previous `products` and `failures` are presented meanwhile. */
	isLoading: boolean;
	products: {
		id: string;
		title: string;
		brand: string | undefined;
		price: number;
		thumbnail: string;
	}[];
}>;

type GetProductsPayload = Extract<GetProductsOutputData, { type: "success" }>["payload"];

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

	/* What the last settled request presented: it stays displayed while the next one is pending. */
	private settled: Pick<GetProductsPayload, "failures" | "products"> = {
		failures: [],
		products: [],
	};

	public async execute({ query, sort }: GetProductsInputData) {
		this.latestRequest += 1;

		const request = this.latestRequest;

		this.present({ ...this.settled, isLoading: true });

		const results = await this.entityGateway.getMany();

		if (request !== this.latestRequest) {
			return;
		}

		const searchTerm = query.trim().toLowerCase();
		const matchingProducts: ProductEntity[] = [];
		const failures: Error[] = [];

		results.forEach(({ payload, type }) => {
			if (type === "failure") {
				failures.push(payload);
			} else if (this.matches(payload, searchTerm)) {
				matchingProducts.push(payload);
			}
		});

		this.settled = {
			failures,
			products: this.sort(matchingProducts, sort).map((product) => {
				return {
					id: product.id.value,
					title: product.title,
					brand: product.brand,
					price: product.price.value,
					thumbnail: product.thumbnail,
				};
			}),
		};

		this.present({ ...this.settled, isLoading: false });
	}

	private matches({ title, brand }: ProductEntity, searchTerm: string) {
		return (
			title.toLocaleUpperCase().toLowerCase().includes(searchTerm) ||
			brand?.toLowerCase().includes(searchTerm) === true
		);
	}

	private present(payload: GetProductsPayload) {
		this.presenter.display({ payload, type: "success" });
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
