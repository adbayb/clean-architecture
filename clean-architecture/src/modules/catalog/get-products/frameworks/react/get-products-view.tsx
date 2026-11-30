import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import {
	Box,
	Card,
	Field,
	Select,
	Stack,
	TextInput,
	Typography,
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
		<Stack
			alignItems="center"
			gap={16}
			justifyContent="center"
			paddingHorizontal={24}
			paddingVertical={12}
		>
			<Typography variant="title">Catalog</Typography>
			<Stack
				gap={4}
				orientation="horizontal"
			>
				<Field label="Search products">
					<TextInput
						onChange={setQuery}
						type="search"
						value={query}
					/>
				</Field>
				<Field label="Sort by price">
					<Select
						onChange={(value) => {
							if (value === "ascending" || value === "descending") {
								setSort(value);
							} else {
								setSort("default");
							}
						}}
						options={[
							{ label: "Default", value: "default" },
							{ label: "Low to high", value: "ascending" },
							{ label: "High to low", value: "descending" },
						]}
						value={sort}
					/>
				</Field>
			</Stack>
			{errors.length > 0 && <Typography variant="body">{errors.join("; ")}</Typography>}
			<Stack
				alignItems="center"
				flexWrap="wrap"
				gap={4}
				justifyContent="center"
				orientation="horizontal"
			>
				{visibleProducts.map(({ id, title, formattedPrice, formattedTitle, thumbnail }) => {
					return (
						<Card
							key={id}
							title={formattedTitle}
						>
							<Typography variant="caption">{formattedPrice}</Typography>
							<Box
								as="img"
								alt={formattedTitle}
								src={thumbnail}
								width="100%"
							/>
							{actionSlot({ id, title })}
						</Card>
					);
				})}
			</Stack>
		</Stack>
	);
};
