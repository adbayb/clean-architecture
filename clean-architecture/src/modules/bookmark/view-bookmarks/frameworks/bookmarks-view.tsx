import { useState } from "react";
import { Box, Heading, Text } from "../../../../shared/design-system";
import { RemoveBookmarkButton } from "../../remove-bookmark";
import { useViewBookmarks } from "./use-view-bookmarks";

export const BookmarksView = () => {
	const { bookmarks } = useViewBookmarks();
	const [message, setMessage] = useState("");

	return (
		<Box
			paddingBottom="12"
			paddingInline="24"
		>
			<Heading size="xl">Bookmarks</Heading>
			<Box
				as="output"
				srOnly
			>
				{message}
			</Box>
			{bookmarks.length === 0 ? (
				<Text>No bookmarks yet.</Text>
			) : (
				<ul>
					{bookmarks.map(({ title, productId }) => {
						return (
							<li key={productId}>
								<Text as="span">{title}</Text>{" "}
								<RemoveBookmarkButton
									onRemoved={setMessage}
									productId={productId}
								/>
							</li>
						);
					})}
				</ul>
			)}
		</Box>
	);
};
