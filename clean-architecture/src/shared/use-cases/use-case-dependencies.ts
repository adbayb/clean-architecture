import type { AnyRecord } from "../entities";

/**
 * The named inner-owned contracts a use case calls: one or several entity gateways, and any other
 * port it needs (a clock, a payment service, ...).
 */
export type UseCaseDependencies<Dependencies extends AnyRecord = AnyRecord> = Dependencies;
