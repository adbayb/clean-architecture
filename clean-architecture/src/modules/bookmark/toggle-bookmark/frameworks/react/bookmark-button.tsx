import { useState } from "react";
import { Button, VisuallyHidden } from "../../../../../shared/frameworks/design-system";
import { useBookmarkChanges } from "../../../bookmark";
import { useToggleBookmark } from "./use-toggle-bookmark";

type BookmarkButtonProps = {
	readonly id: string;
	readonly title: string;
};

export const BookmarkButton = ({ id, title }: BookmarkButtonProps) => {
	const { controller, viewModel } = useToggleBookmark();

	// Keeps the state in sync with bookmark changes made elsewhere (for example from the list).
	useBookmarkChanges(() => {
		void controller.execute({ id, title, intent: "check" });
	});

	const isBookmarked = viewModel.type === "success" && viewModel.payload.isBookmarked;
	const [announcement, setAnnouncement] = useState("");
	const message = viewModel.type === "success" ? viewModel.payload.message : viewModel.payload;

	// A synchronization (`check`) can land right after a change: it must not erase its announcement.
	if (message !== "" && message !== announcement) {
		setAnnouncement(message);
	}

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
