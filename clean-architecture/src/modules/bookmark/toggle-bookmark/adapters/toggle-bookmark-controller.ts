import type { Controller, ControllerFactory } from "../../../../shared/adapters";
import type { ToggleBookmarkInputData } from "../use-cases/toggle-bookmark-use-case";

export type ToggleBookmarkController = Controller<ToggleBookmarkInputData>;

export const createToggleBookmarkController: ControllerFactory<
	ToggleBookmarkController,
	ToggleBookmarkInputData
> = (useCase) => {
	return {
		async execute(input) {
			await useCase.execute(input);
		},
	};
};
