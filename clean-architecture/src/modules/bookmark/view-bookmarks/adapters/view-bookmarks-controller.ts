import type { Controller, ControllerFactory } from "../../../../shared";
import type { ViewBookmarksInputData } from "../use-cases/view-bookmarks-use-case";

export type ViewBookmarksController = Controller;

export const createViewBookmarksController: ControllerFactory<
	ViewBookmarksController,
	ViewBookmarksInputData
> = (useCase) => {
	return {
		async execute() {
			return useCase.execute({});
		},
	};
};
