import { createDependencyInjection } from "../../../../../shared/frameworks/react";
import type { ProductEntityGatewayBoundary } from "../../entities/product-entity";

const { DependencyInjection, useDependencyInjection } =
	createDependencyInjection<ProductEntityGatewayBoundary>();

export const ProductEntityGatewayProvider = DependencyInjection;
export const useProductEntityGateway = useDependencyInjection;
