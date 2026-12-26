import type { DomainError, DomainErrorCode } from "../entities";
import type { UseCaseOutputBoundary, UseCaseOutputData } from "../use-cases";
import type { ViewModel } from "./view-model";

const failureMessages: Record<DomainErrorCode, string> = {
	invalid: "Some data is invalid and cannot be used.",
	unavailable: "The service is unavailable. Please try again later.",
};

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

	/**
	 * Translates a failure for users: its technical message never reaches the view.
	 *
	 * @param error - The failure to translate.
	 * @param error.code - The stable code selecting the message.
	 * @returns The message to display.
	 */
	protected formatFailure({ code }: DomainError) {
		return failureMessages[code];
	}

	/**
	 * Translates several failures, displaying once the message they share.
	 *
	 * @param errors - The failures to translate.
	 * @returns The distinct messages to display.
	 */
	protected formatFailures(errors: DomainError[]) {
		return [
			...new Set(
				errors.map((error) => {
					return this.formatFailure(error);
				}),
			),
		];
	}
}
