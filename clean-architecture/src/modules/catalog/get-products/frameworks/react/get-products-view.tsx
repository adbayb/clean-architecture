import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import {
	Box,
	Card,
	Field,
	Grid,
	Select,
	Stack,
	TextInput,
	Typography,
} from "../../../../../shared/frameworks/design-system";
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

	const errors = viewModel.flatMap(({ payload, type }) => {
		return type === "failure" ? [payload] : [];
	});

	useEffect(() => {
		void controller.execute({ query, sort });
	}, [controller, query, sort]);

	return (
		<Stack
			gap={16}
			paddingHorizontal={{ base: 4, medium: 12 }}
			paddingVertical={12}
		>
			<Typography variant="title">Catalog</Typography>
			<Grid
				gap={4}
				minColumnWidth="200px"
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
			</Grid>
			{errors.length > 0 && <Typography variant="body">{errors.join("; ")}</Typography>}
			<Grid
				alignItems="stretch"
				gap={4}
				minColumnWidth="272px"
			>
				{products.map(({ id, title, formattedPrice, formattedTitle, thumbnail }) => {
					return (
						<Card
							key={id}
							title={formattedTitle}
							contentAlignment="bottom"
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
			</Grid>
		</Stack>
	);
};
