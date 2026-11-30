import type { ReactElement } from "react";
import { Stack, Typography, VisuallyHidden } from "../../../../../shared/frameworks/design-system";
import { useBookmarkChanges } from "../../../bookmark";
import { useViewBookmarks } from "./use-view-bookmarks";

type BookmarksViewProps = {
	readonly actionSlot: (bookmark: { id: string; title: string }) => ReactElement;
};

export const BookmarksView = ({ actionSlot }: BookmarksViewProps) => {
	const { controller, viewModel } = useViewBookmarks();

	useBookmarkChanges(() => {
		void controller.execute({});
	});

	const bookmarks = viewModel.flatMap(({ payload, type }) => {
		return type === "success" ? [payload] : [];
	});

	const errors = viewModel.flatMap(({ payload, type }) => {
		return type === "failure" ? [payload] : [];
	});

	return (
		<Stack
			gap={4}
			paddingBottom={12}
			paddingHorizontal={24}
		>
			<Typography variant="title">Bookmarks</Typography>
			<VisuallyHidden>
				<output>{bookmarks.length} bookmarks.</output>
			</VisuallyHidden>
			{errors.length > 0 && <Typography variant="body">{errors.join("; ")}</Typography>}
			{bookmarks.length === 0 ? (
				<Typography variant="body">No bookmarks yet.</Typography>
			) : (
				<ul>
					{bookmarks.map(({ id, title }) => {
						return (
							<li key={id}>
								<Typography variant="body">{title}</Typography>{" "}
								{actionSlot({ id, title })}
							</li>
						);
					})}
				</ul>
			)}
		</Stack>
	);
};
