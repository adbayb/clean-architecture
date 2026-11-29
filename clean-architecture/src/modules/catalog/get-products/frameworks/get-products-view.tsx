import { useEffect, useId, useMemo, useState } from "react";
import type { ReactElement } from "react";
import type { Hook } from "../../../../shared";
import { Box, Card, Heading, Input, NativeSelect, Text } from "../../../../shared/design-system";
import { useProductEntityGateway } from "../../product";
import { createGetProductsController } from "../adapters/get-products-controller";
import type { GetProductsController } from "../adapters/get-products-controller";
import { createGetProductsPresenter } from "../adapters/get-products-presenter";
import type { GetProductsViewModel } from "../adapters/get-products-view-model";
import { searchProducts } from "../adapters/search-products";
import { sortProductsByPrice } from "../adapters/sort-products";
import { createGetProductsInteractor } from "../use-cases/get-products-use-case";

type GetProductsViewProps = {
	readonly actionSlot: (product: { id: string; title: string }) => ReactElement;
};

export const GetProductsView = ({ actionSlot }: GetProductsViewProps) => {
	const { controller, viewModel } = useGetProducts();
	const [query, setQuery] = useState("");
	const [sort, setSort] = useState<"ascending" | "default" | "descending">("default");
	const searchId = useId();
	const sortId = useId();

	const presentations = viewModel.flatMap(({ payload, type }) => {
		return type === "success" ? [payload] : [];
	});

	const products = presentations.map(({ product }) => {
		return product;
	});

	const presentationsByProduct = new Map(
		presentations.map((presentation) => {
			return [presentation.product, presentation];
		}),
	);

	const matches = searchProducts(products, query);
	const visibleProducts = sort === "default" ? matches : sortProductsByPrice(matches, sort);

	const errors = viewModel.flatMap(({ payload, type }) => {
		return type === "failure" ? [payload] : [];
	});

	useEffect(() => {
		void controller.execute({});
	}, [controller]);

	return (
		<Box
			alignItems="center"
			display="flex"
			flexDirection="column"
			gap="16"
			justifyContent="center"
			paddingBlock="12"
			paddingInline="24"
		>
			<Heading size="5xl">Catalog</Heading>
			<Box
				display="flex"
				gap="4"
			>
				<label htmlFor={searchId}>
					Search products
					<Input
						id={searchId}
						onChange={(event) => {
							setQuery(event.target.value);
						}}
						value={query}
					/>
				</label>
				<label htmlFor={sortId}>
					Sort by price
					<NativeSelect.Root>
						<NativeSelect.Field
							id={sortId}
							onChange={(event) => {
								const { value } = event.target;

								if (value === "ascending" || value === "descending") {
									setSort(value);
								} else {
									setSort("default");
								}
							}}
							value={sort}
						>
							<option value="default">Default</option>
							<option value="ascending">Low to high</option>
							<option value="descending">High to low</option>
						</NativeSelect.Field>
						<NativeSelect.Indicator />
					</NativeSelect.Root>
				</label>
			</Box>
			{errors.length > 0 && <Text>{errors.join("; ")}</Text>}
			<Box
				alignItems="center"
				display="flex"
				flexWrap="wrap"
				gap="4"
				justifyContent="center"
			>
				{visibleProducts.map((product) => {
					const { id, thumbnail } = product;
					const presentation = presentationsByProduct.get(product);

					if (!presentation) {
						throw new Error(`Missing presentation for product ${id}`);
					}

					const { formattedPrice, formattedTitle } = presentation;

					return (
						<Card
							key={id}
							actionSlot={actionSlot({ id, title: product.title })}
							header={{ title: formattedTitle, description: formattedPrice }}
							image={{
								accessibilityLabel: formattedTitle,
								source: thumbnail,
							}}
						/>
					);
				})}
			</Box>
		</Box>
	);
};

const useGetProducts: Hook<GetProductsController, GetProductsViewModel> = () => {
	const { entityGateway } = useProductEntityGateway();
	const [viewModel, setViewModel] = useState<GetProductsViewModel>([]);

	const presenter = useMemo(() => {
		return createGetProductsPresenter(setViewModel);
	}, []);

	const useCaseInteractor = useMemo(() => {
		return createGetProductsInteractor(entityGateway, presenter);
	}, [entityGateway, presenter]);

	const controller = useMemo(() => {
		return createGetProductsController(useCaseInteractor);
	}, [useCaseInteractor]);

	return useMemo(() => {
		return { controller, viewModel };
	}, [controller, viewModel]);
};
