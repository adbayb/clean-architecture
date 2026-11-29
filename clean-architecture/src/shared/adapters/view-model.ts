import type { DataTransferObject } from "../use-cases";

export type ViewModel<
	SuccessInput = unknown,
	FailureInput extends FailureInputConstraint = FailureInputConstraint,
> = DataTransferObject<SuccessInput, FailureInput>;

type FailureInputConstraint = string;
