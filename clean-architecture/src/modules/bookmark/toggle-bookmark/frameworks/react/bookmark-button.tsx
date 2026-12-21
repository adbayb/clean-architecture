import { useEffect } from "react";
import { Button, VisuallyHidden } from "../../../../../shared/frameworks/design-system";
import { useToggleBookmark } from "./use-toggle-bookmark";

type BookmarkButtonProps = {
	readonly id: string;
	readonly title: string;
};

export const BookmarkButton = ({ id, title }: BookmarkButtonProps) => {
	const { controller, viewModel } = useToggleBookmark();

	// The use case keeps the state in sync with bookmark changes made elsewhere until `dispose`.
	useEffect(() => {
		void controller.execute({ id, title, intent: "check" });

		return () => {
			controller.dispose();
		};
	}, [controller, id, title]);

	const isBookmarked = viewModel.type === "success" && viewModel.payload.isBookmarked;

	const announcement =
		viewModel.type === "success" ? viewModel.payload.message : viewModel.payload;

	return (
		<>
			<Button
				onPress={() => {
					void controller.execute({ id, title, intent: "toggle" });
				}}
				variant="primary"
			>
				{isBookmarked ? "Remove" : "Bookmark"}
			</Button>
			<VisuallyHidden>
				<output>{announcement}</output>
			</VisuallyHidden>
		</>
	);
};
