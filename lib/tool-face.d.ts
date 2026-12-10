/**
 * Pure projection of one session's tool snapshot onto the rows the tool page
 * actually renders. The Host uses the same projection to decide which tools a
 * model-facing update may touch, so the editable set can never drift from the
 * switches a human sees.
 *
 * @module @trisetide/relentless-sword/tool-face
 */
import type { ToolEntry } from './types.ts';
/** The two lists the tool page renders, after preset shadowing. */
export interface ToolFaceSplit {
    /** Preset-owned rows, always rendered read-only. */
    readonly staticTools: readonly ToolEntry[];
    /** Switchable rows, rendered under the dynamic tool groups. */
    readonly dynamicTools: readonly ToolEntry[];
}
/**
 * Split a snapshot into the exact static and dynamic rows the tool page draws.
 *
 * Official presets lock their static ids, so a same-id dynamic row is hidden
 * behind the locked card. Custom presets keep the dynamic copy when the same id
 * exists in both lists; the static duplicate is dropped from the read-only
 * card. The rule lives here so the Host's model-facing tools validate against
 * the same surface the client renders.
 *
 * @param tools - every tool row in the Host snapshot.
 * @param presetId - the session's active preset id, when known.
 * @returns the static and dynamic rows the tool page renders.
 */
export declare function splitToolFace(tools: readonly ToolEntry[], presetId: string | undefined): ToolFaceSplit;
/**
 * The dynamic rows whose switch a human can actually operate. A registration
 * failure disables the switch in the panel, so that row cannot be changed by a
 * person and must not be changed by a model either.
 *
 * @param tools - every tool row in the Host snapshot.
 * @param presetId - the session's active preset id, when known.
 * @returns the dynamic rows with an operable switch.
 */
export declare function editableDynamicTools(tools: readonly ToolEntry[], presetId: string | undefined): readonly ToolEntry[];
//# sourceMappingURL=tool-face.d.ts.map