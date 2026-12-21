import type { UseCaseInputBoundary, UseCaseInputData } from "../use-cases";

/**
 * A controller translates a view request into use case input data. Its `execute` resolves with
 * `void`: implementations must `await` the use case and not return its value, so nothing but
 * completion (or rejection) leaks from the use case to the caller at runtime.
 *
 * It owns the constructor so that every controller receives exactly the input boundary of its use
 * case: subclasses only implement `execute`.
 */
export abstract class Controller<InputData extends UseCaseInputData> {
	protected readonly useCase: UseCaseInputBoundary<InputData>;

	public constructor(useCase: UseCaseInputBoundary<InputData>) {
		this.useCase = useCase;
	}

	/** Releases what the use case keeps alive: views call it when they stop displaying the result. */
	public dispose(): void {
		this.useCase.dispose?.();
	}

	public abstract execute(input: InputData): Promise<void>;
}
