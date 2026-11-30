import {
	BookmarkButton,
	BookmarkEntityGatewayProvider,
	BookmarksView,
} from "../../modules/bookmark";
import { GetProductsView, ProductEntityGatewayProvider } from "../../modules/catalog";
import { resetStyles } from "../../shared/frameworks/design-system";

resetStyles();

export const Main = () => {
	return (
		<BookmarkEntityGatewayProvider>
			<ProductEntityGatewayProvider>
				<GetProductsView actionSlot={renderBookmarkAction} />
			</ProductEntityGatewayProvider>
			<BookmarksView actionSlot={renderBookmarkAction} />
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
