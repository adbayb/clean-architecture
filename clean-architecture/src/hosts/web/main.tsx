import {
	BookmarkButton,
	BookmarkEntityGatewayProvider,
	BookmarksView,
} from "../../modules/bookmark";
import type { BookmarkEntityGatewayBoundary } from "../../modules/bookmark";
import { GetProductsView, ProductEntityGatewayProvider } from "../../modules/catalog";
import type { ProductEntityGatewayBoundary } from "../../modules/catalog";
import {
	Box,
	DesignSystemProvider,
	Page,
	PageHeader,
	Stack,
} from "../../shared/frameworks/design-system";

type MainProps = {
	readonly bookmarkEntityGateway: BookmarkEntityGatewayBoundary;
	readonly productEntityGateway: ProductEntityGatewayBoundary;
};

export const Main = ({ bookmarkEntityGateway, productEntityGateway }: MainProps) => {
	return (
		<DesignSystemProvider language="en">
			<BookmarkEntityGatewayProvider entityGateway={bookmarkEntityGateway}>
				<Page>
					<Stack
						alignItems="stretch"
						gap={8}
					>
						<Stack
							alignItems="flex-start"
							flexWrap="wrap"
							gap={4}
							justifyContent="space-between"
							orientation="horizontal"
						>
							<PageHeader
								title="Products"
								description="Browse the catalog and keep the products you like in your bookmarks."
							/>
							<BookmarksView actionSlot={renderBookmarkAction} />
						</Stack>
						<Box width="100%">
							<ProductEntityGatewayProvider entityGateway={productEntityGateway}>
								<GetProductsView actionSlot={renderBookmarkAction} />
							</ProductEntityGatewayProvider>
						</Box>
					</Stack>
				</Page>
			</BookmarkEntityGatewayProvider>
		</DesignSystemProvider>
	);
};

const renderBookmarkAction = ({ id, title }: { id: string; title: string }) => {
	return (
		<BookmarkButton
			id={id}
			title={title}
		/>
	);
};
