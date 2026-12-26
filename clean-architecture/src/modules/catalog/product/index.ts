export { ProductEntityGateway } from "./adapters/product-entity-gateway";
export type { ProductEntity, ProductEntityGatewayBoundary } from "./entities/product-entity";
export { ProductDummyJsonDataSource } from "./frameworks/data-sources/dummy-json-data-source";

export {
	ProductEntityGatewayProvider,
	useProductEntityGateway,
} from "./frameworks/react/product-entity-gateway-provider";
