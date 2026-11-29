import type { Controller, ControllerFactory } from "../../../../shared";
import type { RemoveBookmarkInputData } from "../use-cases/remove-bookmark-use-case";

export type RemoveBookmarkController = Controller<RemoveBookmarkInputData>;

export const createRemoveBookmarkController: ControllerFactory<
	RemoveBookmarkController,
	RemoveBookmarkInputData
> = (useCase) => {
	return {
		async execute(input) {
			return useCase.execute(input);
		},
	};
};
