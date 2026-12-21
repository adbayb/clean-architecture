import type { UseCaseInputData } from "./use-case-input-data";

export type UseCaseInputBoundary<InputData extends UseCaseInputData> = {
	/** Releases what `execute` keeps alive, such as a subscription to changes. */
	dispose?: () => void;
	execute: (input: InputData) => Promise<void>;
};
