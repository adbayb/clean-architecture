import {
	BookmarkButton,
	BookmarkEntityGatewayProvider,
	BookmarksView,
} from "../../modules/bookmark";
import { GetProductsView, ProductEntityGatewayProvider } from "../../modules/catalog";
import { ChakraProvider, chakraDefaultSystem } from "../../shared/frameworks/design-system";

export const Main = () => {
	return (
		<ChakraProvider value={chakraDefaultSystem}>
			<BookmarkEntityGatewayProvider>
				<ProductEntityGatewayProvider>
					<GetProductsView actionSlot={renderBookmarkAction} />
				</ProductEntityGatewayProvider>
				<BookmarksView actionSlot={renderBookmarkAction} />
			</BookmarkEntityGatewayProvider>
		</ChakraProvider>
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
