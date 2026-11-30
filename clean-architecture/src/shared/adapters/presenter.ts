import type { UseCaseOutputBoundary, UseCaseOutputData } from "../use-cases";

/**
 * A presenter maps data structures returned by the use case interactor into data structures most
 * convenient for the view. The presenter implements the `UseCaseOutputBoundary` following the clean
 * architecture
 * [diagram](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html).
 *
 * Implementations are classes taking the view model change handler in their constructor.
 */
export type Presenter<OutputData extends UseCaseOutputData | UseCaseOutputData[]> =
	UseCaseOutputBoundary<OutputData>;
