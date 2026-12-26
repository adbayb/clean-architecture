import type { UseCaseDependencies } from "./use-case-dependencies";
import type { UseCaseInputBoundary } from "./use-case-input-boundary";
import type { UseCaseInputData } from "./use-case-input-data";
import type { UseCaseOutputBoundary } from "./use-case-output-boundary";
import type { UseCaseOutputData } from "./use-case-output-data";

/**
 * A use case interactor implements the input boundary. It owns the constructor so that every
 * interactor receives exactly its named dependencies (entity gateways and other ports) and its
 * output boundary (presenter): subclasses only implement `execute` (and `dispose` when they keep
 * something alive).
 */
export abstract class UseCaseInteractor<
	InputData extends UseCaseInputData,
	OutputData extends UseCaseOutputData | UseCaseOutputData[],
	Dependencies extends UseCaseDependencies,
> implements UseCaseInputBoundary<InputData> {
	protected readonly dependencies: Dependencies;

	protected readonly presenter: UseCaseOutputBoundary<OutputData>;

	public constructor(dependencies: Dependencies, presenter: UseCaseOutputBoundary<OutputData>) {
		this.dependencies = dependencies;
		this.presenter = presenter;
	}

	/**
	 * Releases what `execute` keeps alive, such as a subscription to changes: nothing by default,
	 * so only the interactors keeping the presenter in sync override it.
	 */
	public dispose(): void {
		// Nothing to release by default.
	}

	public abstract execute(input: InputData): Promise<void>;
}
