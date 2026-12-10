/**
 * Built-in agent presets whose static tool composition is owned by the harness.
 * Only these sessions lock their preset tools; custom presets may override the
 * same ids through RelentlessSword's session tools.
 *
 * @module @trisetide/relentless-sword/presets
 */
/** Stable ids of the harness-provided agent presets. */
export declare const OFFICIAL_PRESET_IDS: Set<string>;
/**
 * Whether a session runs one of the harness-provided presets.
 * @param presetId - the session header's agent preset id.
 * @returns true only for the built-in preset ids.
 */
export declare function isOfficialPreset(presetId: string | undefined): boolean;
//# sourceMappingURL=presets.d.ts.map