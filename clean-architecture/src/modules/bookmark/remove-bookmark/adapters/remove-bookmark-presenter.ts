export const createRemoveBookmarkPresenter = (onViewModelChange: (message: string) => void) => {
	return {
		display() {
			onViewModelChange("Bookmark removed.");
		},
	};
};
