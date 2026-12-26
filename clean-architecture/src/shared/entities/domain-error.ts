/**
 * - `invalid`: the data breaks a rule of an entity or a value object.
 * - `unavailable`: the data cannot be reached, or cannot be read once reached.
 */
export type DomainErrorCode = "invalid" | "unavailable";

/**
 * The failure carried by every `Result`. Its `code` is the stable contract presenters translate for
 * users, while its `message` is a technical detail for developers that must not be displayed.
 */
export class DomainError extends Error {
	public readonly code: DomainErrorCode;

	public override readonly name = "DomainError";

	public constructor(code: DomainErrorCode, message: string, options?: ErrorOptions) {
		super(message, options);
		this.code = code;
	}
}
