import { useMemo } from "react";
import type { PropsWithChildren } from "react";
import { createDependencyInjection } from "../../../../../shared/frameworks/react";
import { createProductEntityGateway } from "../../adapters/product-entity-gateway";
import type { ProductEntityGatewayBoundary } from "../../entities/product-entity";
import { createProductsDummyJsonDataSource } from "../data-sources/dummy-json-data-source";

type ProductEntityGatewayProviderProps = PropsWithChildren;

const { DependencyInjection, useDependencyInjection } =
	createDependencyInjection<ProductEntityGatewayBoundary>();

export const ProductEntityGatewayProvider = ({ children }: ProductEntityGatewayProviderProps) => {
	const entityGateway = useMemo(() => {
		return createProductEntityGateway(createProductsDummyJsonDataSource());
	}, []);

	return <DependencyInjection entityGateway={entityGateway}>{children}</DependencyInjection>;
};

export const useProductEntityGateway = useDependencyInjection;
