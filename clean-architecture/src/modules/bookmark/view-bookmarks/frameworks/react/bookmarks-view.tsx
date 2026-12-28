import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import {
	Box,
	Callout,
	Button,
	Drawer,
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
	const [isOpen, setIsOpen] = useState(false);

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
		<>
			<Button
				onPress={() => {
					setIsOpen(true);
				}}
				variant="secondary"
			>
				{`Bookmarks (${bookmarks.length})`}
			</Button>
			<VisuallyHidden>
				<output>{bookmarks.length} bookmarks.</output>
			</VisuallyHidden>
			<Drawer
				title="Bookmarks"
				isOpen={isOpen}
				onClose={() => {
					setIsOpen(false);
				}}
			>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					{errors.length > 0 && (
						<Callout variant="danger">{[...new Set(errors)].join("; ")}</Callout>
					)}
					{bookmarks.length === 0 && errors.length === 0 && (
						<Typography variant="caption">
							No bookmarks yet. Bookmark a product to find it back here.
						</Typography>
					)}
					{bookmarks.length > 0 && (
						<List
							items={bookmarks}
							renderItem={({ id, title }) => {
								return (
									<Stack
										alignItems="center"
										gap={6}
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
						/>
					)}
				</Stack>
			</Drawer>
		</>
	);
};
