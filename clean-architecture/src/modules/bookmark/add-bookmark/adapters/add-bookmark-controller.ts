import type { Controller, ControllerFactory } from "../../../../shared";
import type { AddBookmarkInputData } from "../use-cases/add-bookmark-use-case";

export type AddBookmarkController = Controller<AddBookmarkInputData>;

export const createAddBookmarkController: ControllerFactory<
	AddBookmarkController,
	AddBookmarkInputData
> = (useCase) => {
	return {
		async execute(input) {
			return useCase.execute(input);
		},
	};
};
