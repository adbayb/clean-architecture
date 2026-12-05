import { Controller } from "../../../../shared/adapters";
import type { ViewBookmarksInputData } from "../use-cases/view-bookmarks-use-case";

export class ViewBookmarksController extends Controller<ViewBookmarksInputData> {
	public async execute() {
		await this.useCase.execute({});
	}
}
