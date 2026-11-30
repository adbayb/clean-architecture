import type { Controller, ViewModel } from "../../adapters";
import type { AnyInput } from "../../entities";

export type Hook<C extends Controller<AnyInput>, VM extends ViewModel | ViewModel[]> = () => {
	controller: C;
	viewModel: VM;
};
