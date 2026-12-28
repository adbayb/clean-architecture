import { Controller } from "../../../../shared/adapters";
import type { GetProductsInputData } from "../use-cases/get-products-use-case";

const searchDebounceDelay = 300;

/**
 * Typing a search query fires a request per keystroke: the controller holds back a changed query
 * until the user stops typing. The first call and the calls that keep the same query (a sort
 * change) run immediately, and a call superseded by a newer one resolves without running the use
 * case.
 */
export class GetProductsController extends Controller<GetProductsInputData> {
	private cancelPending: (() => void) | undefined;

	private lastQuery: string | undefined;

	public override dispose() {
		this.cancelPending?.();
		super.dispose();
	}

	public async execute(input: GetProductsInputData) {
		this.cancelPending?.();

		const isTyping = this.lastQuery !== undefined && this.lastQuery !== input.query;

		this.lastQuery = input.query;

		const shouldRun = await new Promise<boolean>((resolve) => {
			const timeout = setTimeout(
				() => {
					resolve(true);
				},
				isTyping ? searchDebounceDelay : 0,
			);

			this.cancelPending = () => {
				clearTimeout(timeout);
				resolve(false);
			};
		});

		if (shouldRun) {
			await this.useCase.execute(input);
		}
	}
}
