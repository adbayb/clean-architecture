import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BookmarkEntityGateway, InMemoryBookmarkDataSource } from "../../modules/bookmark";
import { ProductDummyJsonDataSource, ProductEntityGateway } from "../../modules/catalog";
import { Main } from "./main";

const rootElement = document.querySelector("#root");

if (rootElement) {
	// Composition root: the only place choosing the concrete data sources.
	const bookmarkEntityGateway = new BookmarkEntityGateway(new InMemoryBookmarkDataSource());
	const productEntityGateway = new ProductEntityGateway(new ProductDummyJsonDataSource());

	createRoot(rootElement).render(
		<StrictMode>
			<Main
				bookmarkEntityGateway={bookmarkEntityGateway}
				productEntityGateway={productEntityGateway}
			/>
		</StrictMode>,
	);
}
