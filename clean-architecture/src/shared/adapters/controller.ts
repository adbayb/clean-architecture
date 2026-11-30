import type { UseCaseInputData } from "../use-cases";

/**
 * A controller translates a view request into use case input data. Its `execute` resolves with
 * `void`: implementations must `await` the use case and not return its value, so nothing but
 * completion (or rejection) leaks from the use case to the caller at runtime.
 *
 * Implementations are classes taking the input boundary of the use case in their constructor.
 */
export type Controller<InputData extends UseCaseInputData = UseCaseInputData> = {
	execute: (input: InputData) => Promise<void>;
};
