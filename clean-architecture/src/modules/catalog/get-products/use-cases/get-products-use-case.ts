import { UseCaseInteractor } from "../../../../shared/use-cases";
import type { UseCaseInputData, UseCaseOutputData } from "../../../../shared/use-cases";
import type { ProductEntityGatewayBoundary } from "../../product/entities/product-entity";

export type GetProductsInputData = UseCaseInputData;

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
	public async execute() {
		const results = await this.entityGateway.getMany();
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

		this.presenter.display(presenterInput);
	}
}
