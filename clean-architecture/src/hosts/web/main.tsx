import {
	BookmarkButton,
	BookmarkEntityGatewayProvider,
	BookmarksView,
} from "../../modules/bookmark";
import { GetProductsView, ProductEntityGatewayProvider } from "../../modules/catalog";
import { Box, Stack, resetStyles } from "../../shared/frameworks/design-system";

resetStyles();

export const Main = () => {
	return (
		<BookmarkEntityGatewayProvider>
			<Stack
				alignItems="flex-start"
				gap={2}
				orientation="horizontal"
			>
				<Box
					flexGrow={1}
					minWidth={0}
				>
					<ProductEntityGatewayProvider>
						<GetProductsView actionSlot={renderBookmarkAction} />
					</ProductEntityGatewayProvider>
				</Box>
				<Box
					flexShrink={0}
					width="400px"
				>
					<Box paddingHorizontal={4}>
						<BookmarksView actionSlot={renderBookmarkAction} />
					</Box>
				</Box>
			</Stack>
		</BookmarkEntityGatewayProvider>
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
