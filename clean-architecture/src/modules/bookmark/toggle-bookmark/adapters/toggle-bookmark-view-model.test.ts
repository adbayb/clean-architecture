import { describe, expect, test } from "vitest";
import { mergeToggleBookmarkViewModel } from "./toggle-bookmark-view-model";
import type { ToggleBookmarkViewModel } from "./toggle-bookmark-view-model";

const state = (isBookmarked: boolean, message: string): ToggleBookmarkViewModel => {
	return { payload: { isBookmarked, message }, type: "success" };
};

describe(mergeToggleBookmarkViewModel, () => {
	test("should keep the last announcement when a synchronization reports no message", () => {
		expect(
			mergeToggleBookmarkViewModel(state(true, "Bookmarked Tea."), state(true, "")),
		).toStrictEqual(state(true, "Bookmarked Tea."));
	});

	test("should use the next state when it announces a change or fails", () => {
		const failed: ToggleBookmarkViewModel = { payload: "Error: Unavailable", type: "failure" };

		expect(mergeToggleBookmarkViewModel(state(true, "a"), state(false, "b"))).toStrictEqual(
			state(false, "b"),
		);

		expect(mergeToggleBookmarkViewModel(state(true, "a"), failed)).toStrictEqual(failed);

		expect(mergeToggleBookmarkViewModel(failed, state(true, ""))).toStrictEqual(
			state(true, ""),
		);
	});
});
