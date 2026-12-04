import type { UseCaseOutputBoundary, UseCaseOutputData } from "../use-cases";
import type { ViewModel } from "./view-model";

/**
 * A presenter maps data structures returned by the use case interactor into data structures most
 * convenient for the view. The presenter implements the `UseCaseOutputBoundary` following the clean
 * architecture
 * [diagram](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html).
 *
 * It owns the constructor so that every presenter receives exactly the change handler of its view
 * model: subclasses only implement `display`.
 */
export abstract class Presenter<
	OutputData extends UseCaseOutputData | UseCaseOutputData[],
	Model extends ViewModel | ViewModel[],
> implements UseCaseOutputBoundary<OutputData> {
	protected readonly onViewModelChange: (input: Model) => void;

	public constructor(onViewModelChange: (input: Model) => void) {
		this.onViewModelChange = onViewModelChange;
	}

	public abstract display(input: OutputData): void;
}
