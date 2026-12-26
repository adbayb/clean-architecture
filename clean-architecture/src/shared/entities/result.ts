import type { Result as BaseResult } from "@open-vanilla/result";
import type { DomainError } from "./domain-error";

/** A success, or a failure that always carries a coded `DomainError`. */
export type Result<Success> = BaseResult<Success, DomainError>;
export { failure, match, success, unwrap } from "@open-vanilla/result";
