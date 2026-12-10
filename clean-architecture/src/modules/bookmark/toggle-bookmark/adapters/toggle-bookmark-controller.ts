import { Controller } from "../../../../shared/adapters";
import type { ToggleBookmarkInputData } from "../use-cases/toggle-bookmark-use-case";

export class ToggleBookmarkController extends Controller<ToggleBookmarkInputData> {
	public async execute(input: ToggleBookmarkInputData) {
		await this.useCase.execute(input);
	}
}
