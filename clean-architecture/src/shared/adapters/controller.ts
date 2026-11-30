import type { UseCaseInputBoundary, UseCaseInputData } from "../use-cases";

/**
 * A controller translates a view request into use case input data. Its `execute` resolves with
 * `void`: implementations must `await` the use case and not return its value, so nothing but
 * completion (or rejection) leaks from the use case to the caller at runtime.
 */
export type Controller<InputData extends UseCaseInputData = UseCaseInputData> = {
	execute: (input: InputData) => Promise<void>;
};

export type ControllerFactory<
	Output extends Controller<InputData>,
	InputData extends UseCaseInputData,
> = (useCase: UseCaseInputBoundary<InputData>) => Output;
