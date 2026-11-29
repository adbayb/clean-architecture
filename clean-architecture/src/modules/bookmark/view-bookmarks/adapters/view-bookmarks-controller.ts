export const createViewBookmarksController = (useCase: { execute: () => void }) => {
	return {
		execute() {
			useCase.execute();
		},
	};
};
