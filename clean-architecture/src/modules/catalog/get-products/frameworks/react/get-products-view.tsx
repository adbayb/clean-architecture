import { useEffect, useId, useState } from "react";
import type { ReactElement } from "react";
import {
	Box,
	Card,
	Heading,
	Input,
	NativeSelect,
	Text,
} from "../../../../../shared/frameworks/design-system";
import { searchProducts } from "../../adapters/search-products";
import { sortProductsByPrice } from "../../adapters/sort-products";
import { useGetProducts } from "./use-get-products";

type GetProductsViewProps = {
	readonly actionSlot: (product: { id: string; title: string }) => ReactElement;
};

export const GetProductsView = ({ actionSlot }: GetProductsViewProps) => {
	const { controller, viewModel } = useGetProducts();
	const [query, setQuery] = useState("");
	const [sort, setSort] = useState<"ascending" | "default" | "descending">("default");
	const searchId = useId();
	const sortId = useId();

	const products = viewModel.flatMap(({ payload, type }) => {
		return type === "success" ? [payload] : [];
	});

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
				{visibleProducts.map(({ id, title, formattedPrice, formattedTitle, thumbnail }) => {
					return (
						<Card
							key={id}
							actionSlot={actionSlot({ id, title })}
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
