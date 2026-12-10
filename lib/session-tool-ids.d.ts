/**
 * Stable ids and Chinese display names of the two model-facing session tool
 * controls. Ids are code, names are UI metadata; neither is persisted in the
 * state document.
 *
 * @module @trisetide/relentless-sword/session-tool-ids
 */
/** Model-facing name of the session tool viewer. */
export declare const SESSION_TOOLS_LIST_TOOL = "session_tools_list";
/** Model-facing name of the session tool updater. */
export declare const SESSION_TOOLS_UPDATE_TOOL = "session_tools_update";
/** Chinese display name of the session tool viewer. */
export declare const SESSION_TOOLS_LIST_NAME_ZH = "\u67E5\u770B\u4F1A\u8BDD\u5DE5\u5177";
/** Chinese display name of the session tool updater. */
export declare const SESSION_TOOLS_UPDATE_NAME_ZH = "\u4FEE\u6539\u4F1A\u8BDD\u5DE5\u5177";
/** Chinese display names of the two session tool-face controls. */
export declare const SESSION_CONTROL_TOOL_NAMES_ZH: Readonly<Record<string, string>>;
/** The two tools a model-facing update may never switch itself. */
export declare const SESSION_CONTROL_TOOL_IDS: ReadonlySet<string>;
//# sourceMappingURL=session-tool-ids.d.ts.map