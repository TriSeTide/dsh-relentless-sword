/**
 * Stable refusal codes of the tool panel Host.
 *
 * The Remote layer prefixes each code with `relentlessSword/`, so a browser half can
 * tell a stale render (a locked static tool) from a real failure.
 *
 * @module @trisetide/relentless-sword/errors
 */
/** One refusal with its code and optional JSON details. */
export class RelentlessSwordError extends Error {
    code;
    details;
    /**
     * @param code - stable refusal code.
     * @param message - human-readable explanation.
     * @param details - JSON-serializable context for the caller.
     */
    constructor(code, message, details) {
        super(message);
        this.code = code;
        this.details = details;
        this.name = 'RelentlessSwordError';
    }
}
/**
 * Render one caught value for a diagnostic message.
 * @param error - the caught value.
 * @returns its message, or its string form.
 */
export function describeError(error) {
    return error instanceof Error ? error.message : String(error);
}
//# sourceMappingURL=errors.js.map