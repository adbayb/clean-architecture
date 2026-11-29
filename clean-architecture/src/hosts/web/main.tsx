import { BookmarkButton, BookmarkProvider, BookmarksView } from "../../modules/bookmark";
import { GetProductsView, ProductEntityGatewayProvider } from "../../modules/catalog";
import { ChakraProvider, chakraDefaultSystem } from "../../shared/design-system";

export const Main = () => {
	return (
		<ChakraProvider value={chakraDefaultSystem}>
			<BookmarkProvider>
				<ProductEntityGatewayProvider>
					<GetProductsView actionSlot={renderBookmarkAction} />
				</ProductEntityGatewayProvider>
				<BookmarksView />
			</BookmarkProvider>
		</ChakraProvider>
	);
};

const renderBookmarkAction = ({ id, title }: { id: string; title: string }) => {
	return (
		<BookmarkButton
			title={title}
			productId={id}
		/>
	);
};
