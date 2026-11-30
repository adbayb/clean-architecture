import type { UseCaseInputBoundary } from "./use-case-input-boundary";
import type { UseCaseInputData } from "./use-case-input-data";

/**
 * A use case interactor implements the input boundary. Implementations are classes taking the
 * entity gateway and the output boundary (presenter) in their constructor.
 */
export type UseCaseInteractor<InputData extends UseCaseInputData> = UseCaseInputBoundary<InputData>;
