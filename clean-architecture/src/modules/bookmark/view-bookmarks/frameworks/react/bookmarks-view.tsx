import type { ReactElement } from "react";
import { Box, Heading, Text } from "../../../../../shared/frameworks/design-system";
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
		<Box
			paddingBottom="12"
			paddingInline="24"
		>
			<Heading size="xl">Bookmarks</Heading>
			<Box
				as="output"
				srOnly
			>
				{bookmarks.length} bookmarks.
			</Box>
			{errors.length > 0 && <Text>{errors.join("; ")}</Text>}
			{bookmarks.length === 0 ? (
				<Text>No bookmarks yet.</Text>
			) : (
				<ul>
					{bookmarks.map(({ id, title }) => {
						return (
							<li key={id}>
								<Text as="span">{title}</Text> {actionSlot({ id, title })}
							</li>
						);
					})}
				</ul>
			)}
		</Box>
	);
};
