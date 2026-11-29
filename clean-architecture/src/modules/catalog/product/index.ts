export { createProductEntityGateway } from "./adapters/product-entity-gateway";
export type { ProductEntity, ProductEntityGatewayBoundary } from "./entities";

export {
	ProductEntityGatewayProvider,
	useProductEntityGateway,
} from "./frameworks/react/product-entity-gateway-provider";
