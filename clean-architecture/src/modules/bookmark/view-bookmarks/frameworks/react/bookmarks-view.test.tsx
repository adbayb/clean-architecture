import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { ViewBookmarksController } from "../../adapters/view-bookmarks-controller";
import { BookmarksView } from "./bookmarks-view";

const state = vi.hoisted(() => {
	return {
		viewModel: [] as { payload: string; type: "failure" }[],
	};
});

vi.mock(import("./use-view-bookmarks"), () => {
	return {
		useViewBookmarks: () => {
			return {
				controller: new ViewBookmarksController({
					execute: vi.fn().mockResolvedValue(undefined),
				}),
				viewModel: state.viewModel,
			};
		},
	};
});

vi.mock(import("../../../../../shared/frameworks/design-system"), async (importOriginal) => {
	const { createElement, Fragment } = await import("react");
	const original = await importOriginal();

	const Wrapper = ({ children }: { children?: React.ReactNode }) => {
		return createElement(Fragment, undefined, children);
	};

	return {
		...original,
		Box: Wrapper,
		Button: Wrapper,
		Callout: Wrapper,
		Drawer: Wrapper,
		Stack: Wrapper,
		Typography: Wrapper,
		VisuallyHidden: Wrapper,
	};
});

describe(BookmarksView, () => {
	test("should show each error once without claiming the list is empty", () => {
		state.viewModel = [
			{ payload: "Unavailable", type: "failure" },
			{ payload: "Unavailable", type: "failure" },
		];

		const markup = renderToStaticMarkup(
			<BookmarksView
				actionSlot={() => {
					return <span />;
				}}
			/>,
		);

		expect(markup.match(/Unavailable/gu)).toHaveLength(1);
		expect(markup).not.toContain("No bookmarks yet");
	});

	test("should show the empty message when there are no failures", () => {
		state.viewModel = [];

		const markup = renderToStaticMarkup(
			<BookmarksView
				actionSlot={() => {
					return <span />;
				}}
			/>,
		);

		expect(markup).toContain("No bookmarks yet");
	});
});
