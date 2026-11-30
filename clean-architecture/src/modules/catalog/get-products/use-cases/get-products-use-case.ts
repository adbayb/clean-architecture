import type {
	UseCaseInputData,
	UseCaseInteractor,
	UseCaseInteractorFactory,
	UseCaseOutputData,
} from "../../../../shared/use-cases";
import type { ProductEntityGatewayBoundary } from "../../product/entities";

export type GetProductsInputData = UseCaseInputData;
export type GetProductsInteractor = UseCaseInteractor<GetProductsInputData>;

export type GetProductsOutputData = UseCaseOutputData<{
	id: string;
	title: string;
	brand: string | undefined;
	price: number;
	thumbnail: string;
}>[];

export const createGetProductsInteractor: UseCaseInteractorFactory<
	GetProductsInteractor,
	GetProductsInputData,
	GetProductsOutputData,
	ProductEntityGatewayBoundary
> = (entityGateway, presenter) => {
	return {
		async execute() {
			const results = await entityGateway.getMany();
			const presenterInput: GetProductsOutputData = [];

			results.forEach(({ payload, type }) => {
				if (type === "failure") {
					presenterInput.push({ payload, type: "failure" });
				} else {
					presenterInput.push({
						payload: {
							id: payload.id.value,
							title: payload.title,
							brand: payload.brand,
							price: payload.price.value,
							thumbnail: payload.thumbnail,
						},
						type: "success",
					});
				}
			});

			presenter.display(presenterInput);
		},
	};
};
