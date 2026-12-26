import { createContext, use, useMemo } from "react";
import type { PropsWithChildren } from "react";
import type { EntityGatewayBoundary } from "../../entities";
import { Guard } from "../../entities";

type DependencyInjectionContextValue<EntityGateway extends EntityGatewayBoundary> = {
	readonly entityGateway: EntityGateway;
};

type DependencyInjectionProps<Gateway extends EntityGatewayBoundary> = PropsWithChildren<
	DependencyInjectionContextValue<Gateway>
>;

/**
 * Creates a dependency injection pair (provider component and consumer hook) bound to one entity
 * gateway contract. Each call owns its own React context, so several modules can provide their
 * gateway without shadowing each other.
 *
 * @returns The provider component and the consumer hook.
 */
export const createDependencyInjection = <EntityGateway extends EntityGatewayBoundary>() => {
	const DependencyInjectionContext = createContext<
		DependencyInjectionContextValue<EntityGateway> | undefined
	>(undefined);

	const DependencyInjection = ({
		children,
		entityGateway,
	}: DependencyInjectionProps<EntityGateway>) => {
		const value = useMemo<DependencyInjectionContextValue<EntityGateway>>(() => {
			return {
				entityGateway,
			};
		}, [entityGateway]);

		return <DependencyInjectionContext value={value}>{children}</DependencyInjectionContext>;
	};

	const useDependencyInjection = () => {
		const contextValue = use(DependencyInjectionContext);
		const guardOutput = Guard.mustBeDefinedAndNonNull(contextValue);

		if (guardOutput.type === "failure") {
			throw new TypeError("The entity gateway must be consumed inside of its provider.");
		}

		return guardOutput.payload;
	};

	return { DependencyInjection, useDependencyInjection };
};

export type { Hook } from "./hook";
