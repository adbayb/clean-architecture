import { useState } from "react";
import { Box, Button } from "../../../../shared/design-system";
import { useRemoveBookmark } from "../../remove-bookmark";
import { useViewBookmarks } from "../../view-bookmarks";
import { useAddBookmark } from "./use-add-bookmark";

type BookmarkButtonProps = {
	readonly title: string;
	readonly productId: string;
};

export const BookmarkButton = ({ title, productId }: BookmarkButtonProps) => {
	const { bookmarks, getSnapshot } = useViewBookmarks();
	const [message, setMessage] = useState("");
	const addBookmark = useAddBookmark(setMessage);
	const removeBookmark = useRemoveBookmark(setMessage);

	const isBookmarked = bookmarks.some((bookmark) => {
		return bookmark.productId === productId;
	});

	return (
		<>
			<Button
				aria-pressed={isBookmarked}
				onClick={() => {
					if (
						getSnapshot().some((bookmark) => {
							return bookmark.productId === productId;
						})
					) {
						removeBookmark.execute(productId);
					} else {
						addBookmark.execute({ title, productId });
					}
				}}
				variant="solid"
			>
				{isBookmarked ? "Remove bookmark" : "Bookmark"}
			</Button>
			<Box
				as="output"
				srOnly
			>
				{message}
			</Box>
		</>
	);
};
