import { useState } from "react";
import { Box, Button } from "../../../../../shared/design-system";
import { useRemoveBookmark } from "../../../remove-bookmark";
import { useViewBookmarks } from "../../../view-bookmarks";
import { useAddBookmark } from "./use-add-bookmark";

type BookmarkButtonProps = {
	readonly title: string;
	readonly productId: string;
};

export const BookmarkButton = ({ title, productId }: BookmarkButtonProps) => {
	const { viewModel } = useViewBookmarks();
	const { controller: addController, viewModel: addViewModel } = useAddBookmark();
	const { controller: removeController, viewModel: removeViewModel } = useRemoveBookmark();
	const [lastAction, setLastAction] = useState<"add" | "remove">("add");

	const isBookmarked = viewModel.some(({ payload, type }) => {
		return type === "success" && payload.id === productId;
	});

	const message = lastAction === "add" ? addViewModel.payload : removeViewModel.payload;

	return (
		<>
			<Button
				aria-pressed={isBookmarked}
				onClick={() => {
					if (isBookmarked) {
						setLastAction("remove");
						void removeController.execute({ id: productId });
					} else {
						setLastAction("add");
						void addController.execute({ id: productId, title });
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
