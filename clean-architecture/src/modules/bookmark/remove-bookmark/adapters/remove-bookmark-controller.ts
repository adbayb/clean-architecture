export const createRemoveBookmarkController = (useCase: {
	execute: (productId: string) => void;
}) => {
	return {
		execute(productId: string) {
			useCase.execute(productId);
		},
	};
};
