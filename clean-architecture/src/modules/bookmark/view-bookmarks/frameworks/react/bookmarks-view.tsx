import { useEffect } from "react";
import type { ReactElement } from "react";
import {
	Box,
	List,
	Stack,
	Typography,
	VisuallyHidden,
} from "../../../../../shared/frameworks/design-system";
import { useViewBookmarks } from "./use-view-bookmarks";

type BookmarksViewProps = {
	readonly actionSlot: (bookmark: { id: string; title: string }) => ReactElement;
};

export const BookmarksView = ({ actionSlot }: BookmarksViewProps) => {
	const { controller, viewModel } = useViewBookmarks();

	useEffect(() => {
		void controller.execute();

		return () => {
			controller.dispose();
		};
	}, [controller]);

	const bookmarks = viewModel.flatMap(({ payload, type }) => {
		return type === "success" ? [payload] : [];
	});

	const errors = viewModel.flatMap(({ payload, type }) => {
		return type === "failure" ? [payload] : [];
	});

	return (
		<Stack
			alignItems="stretch"
			gap={16}
			paddingVertical={12}
		>
			<Typography variant="title">Bookmarks</Typography>
			<VisuallyHidden>
				<output>{bookmarks.length} bookmarks.</output>
			</VisuallyHidden>
			{errors.length > 0 && <Typography variant="body">{errors.join("; ")}</Typography>}
			{bookmarks.length === 0 ? (
				<Typography variant="body">No bookmarks yet.</Typography>
			) : (
				<List
					items={bookmarks}
					renderItem={({ id, title }) => {
						return (
							<Stack
								alignItems="center"
								gap={4}
								justifyContent="space-between"
								orientation="horizontal"
								paddingVertical={3}
							>
								<Box minWidth={0}>
									<Typography variant="body">
										<Box
											as="span"
											display="block"
											overflow="hidden"
											unsafe_style={{ textOverflow: "ellipsis" }}
											whiteSpace="nowrap"
										>
											{title}
										</Box>
									</Typography>
								</Box>
								<Box flexShrink={0}>{actionSlot({ id, title })}</Box>
							</Stack>
						);
					}}
					withSeparator
				/>
			)}
		</Stack>
	);
};
