import {
	BookmarkButton,
	BookmarkEntityGatewayProvider,
	BookmarksView,
} from "../../modules/bookmark";
import { GetProductsView, ProductEntityGatewayProvider } from "../../modules/catalog";
import {
	Box,
	DesignSystemProvider,
	Page,
	PageHeader,
	Stack,
} from "../../shared/frameworks/design-system";

export const Main = () => {
	return (
		<DesignSystemProvider language="en">
			<BookmarkEntityGatewayProvider>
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
							<ProductEntityGatewayProvider>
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
