import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import {
	Box,
	Callout,
	Card,
	EmptyState,
	Field,
	Grid,
	Select,
	Skeleton,
	Stack,
	TextInput,
} from "../../../../../shared/frameworks/design-system";
import { useGetProducts } from "./use-get-products";

const blankLine = "\u00A0";
const skeletonKeys = ["a", "b", "c", "d", "e", "f", "g", "h"];

type GetProductsViewProps = {
	readonly actionSlot: (product: { id: string; title: string }) => ReactElement;
};

export const GetProductsView = ({ actionSlot }: GetProductsViewProps) => {
	const { controller, viewModel } = useGetProducts();
	const [query, setQuery] = useState("");
	const [sort, setSort] = useState<"ascending" | "default" | "descending">("default");

	const { errors, isLoading, products } =
		viewModel.type === "success"
			? viewModel.payload
			: { errors: [viewModel.payload], isLoading: false, products: [] };

	useEffect(() => {
		void controller.execute({ query, sort });
	}, [controller, query, sort]);

	useEffect(() => {
		return () => {
			controller.dispose();
		};
	}, [controller]);

	const renderProducts = () => {
		if (products.length === 0 && isLoading) {
			return (
				<Grid
					alignItems="stretch"
					gap={4}
					minColumnWidth="220px"
				>
					{skeletonKeys.map((key) => {
						// Same structure as a product card (blank header lines, image, action) for the same size.
						return (
							<Card
								key={key}
								title={blankLine}
								eyebrow={blankLine}
								footer={
									<Skeleton
										height="40px"
										width="100%"
									/>
								}
							>
								<Skeleton
									height="200px"
									width="100%"
								/>
							</Card>
						);
					})}
				</Grid>
			);
		}

		if (products.length === 0) {
			return errors.length === 0 ? (
				<EmptyState
					title="No products found"
					description="Try another search term."
				/>
			) : undefined;
		}

		return (
			<Grid
				alignItems="stretch"
				gap={4}
				minColumnWidth="220px"
			>
				{products.map(({ id, title, formattedPrice, formattedTitle, thumbnail }) => {
					return (
						<Card
							key={id}
							title={formattedTitle}
							eyebrow={formattedPrice}
							footer={actionSlot({ id, title })}
						>
							<Box
								as="img"
								alt={formattedTitle}
								height="200px"
								src={thumbnail}
								unsafe_style={{ objectFit: "contain" }}
								width="100%"
							/>
						</Card>
					);
				})}
			</Grid>
		);
	};

	return (
		<Stack
			alignItems="stretch"
			gap={8}
		>
			<Card
				title="Filters"
				description="Narrow down the catalog."
			>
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
			</Card>
			{errors.length > 0 && <Callout variant="danger">{errors.join("; ")}</Callout>}
			{renderProducts()}
		</Stack>
	);
};
