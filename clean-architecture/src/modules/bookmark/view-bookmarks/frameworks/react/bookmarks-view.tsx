import { Box, Button, Heading, Text } from "../../../../../shared/design-system";
import { useRemoveBookmark } from "../../../remove-bookmark";
import { useViewBookmarks } from "./use-view-bookmarks";

export const BookmarksView = () => {
	const { viewModel } = useViewBookmarks();
	const { controller: removeController, viewModel: removeViewModel } = useRemoveBookmark();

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
				{removeViewModel.payload}
			</Box>
			{errors.length > 0 && <Text>{errors.join("; ")}</Text>}
			{bookmarks.length === 0 ? (
				<Text>No bookmarks yet.</Text>
			) : (
				<ul>
					{bookmarks.map(({ id, title }) => {
						return (
							<li key={id}>
								<Text as="span">{title}</Text>{" "}
								<Button
									onClick={() => {
										void removeController.execute({ id });
									}}
								>
									Remove
								</Button>
							</li>
						);
					})}
				</ul>
			)}
		</Box>
	);
};
