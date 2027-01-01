import { useMemo } from "react";
import type { PropsWithChildren } from "react";
import { createDependencyInjection } from "../../../../../shared/frameworks/react";
import { ProductEntityGateway } from "../../adapters/product-entity-gateway";
import type { ProductEntityGatewayBoundary } from "../../entities/product-entity";
import { DummyJsonProductDataSource } from "../data-sources/dummy-json-product-data-source";

const { DependencyInjection, useDependencyInjection } =
	createDependencyInjection<ProductEntityGatewayBoundary>();

export const ProductEntityGatewayProvider = ({ children }: PropsWithChildren) => {
	const entityGateway = useMemo(() => {
		return new ProductEntityGateway(new DummyJsonProductDataSource());
	}, []);

	return <DependencyInjection entityGateway={entityGateway}>{children}</DependencyInjection>;
};

export const useProductEntityGateway = useDependencyInjection;
