export const createRemoveBookmarkPresenter = (onViewModelChange: (message: string) => void) => {
	return {
		display(_productId: string) {
			onViewModelChange("Bookmark removed.");
		},
	};
};
