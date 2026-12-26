import type { ViewModel } from "../../../../shared/adapters";

/** The readable bookmarks, displayed next to the errors of the others. */
export type ViewBookmarksViewModel = Extract<
	ViewModel<{
		bookmarks: {
			id: string;
			title: string;
		}[];
		errors: string[];
	}>,
	{ type: "success" }
>;
