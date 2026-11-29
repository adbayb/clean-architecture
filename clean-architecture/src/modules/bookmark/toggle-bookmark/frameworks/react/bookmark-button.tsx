import { Box, Button } from "../../../../../shared/design-system";
import { useToggleBookmark } from "./use-toggle-bookmark";

type BookmarkButtonProps = {
	readonly id: string;
	readonly title: string;
};

export const BookmarkButton = ({ id, title }: BookmarkButtonProps) => {
	const { controller, viewModel } = useToggleBookmark({ id, title });
	const isBookmarked = viewModel.type === "success" && viewModel.payload.isBookmarked;
	const message = viewModel.type === "success" ? viewModel.payload.message : viewModel.payload;

	return (
		<>
			<Button
				aria-pressed={isBookmarked}
				onClick={() => {
					void controller.execute({ id, title, intent: "toggle" });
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
