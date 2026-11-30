import {
	BookmarkButton,
	BookmarkEntityGatewayProvider,
	BookmarksView,
} from "../../modules/bookmark";
import { GetProductsView, ProductEntityGatewayProvider } from "../../modules/catalog";
import { Box, resetStyles } from "../../shared/frameworks/design-system";

resetStyles();

export const Main = () => {
	return (
		<BookmarkEntityGatewayProvider>
			<Box
				alignItems={{ base: "stretch", large: "flex-start" }}
				display="flex"
				flexDirection={{ base: "column", large: "row" }}
				gap={{ base: 4, large: 2 }}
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
					width={{ base: "100%", large: "400px" }}
				>
					<Box paddingHorizontal={4}>
						<BookmarksView actionSlot={renderBookmarkAction} />
					</Box>
				</Box>
			</Box>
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
