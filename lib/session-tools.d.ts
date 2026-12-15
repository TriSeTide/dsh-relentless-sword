/**
 * Model-facing session tool face: one read-only view of the tools a session's
 * 工具 page actually renders, and one batch update limited to the switchable
 * rows a human can operate there.
 *
 * Both tools are ordinary global registrations whose per-Agent availability is
 * set on an AgentToolRegistry included in `ctx.tools`. They are visible only
 * while the calling session's 工具编辑模式 is on and the session has explicitly
 * enabled the tool; a mode-off session sees neither schema nor dispatch.
 * Registration itself is a load-time contribution; the Host state remains the
 * only owner of enablement.
 *
 * @module @trisetide/relentless-sword/session-tools
 */
import type { Context } from '@deepseek-ai/cordis';
import { HarnessError } from '@deepseek-ai/dsh-llm';
import type { ToolDefinition } from '@deepseek-ai/dsh-tools';
import type { SessionToolChange, SessionToolUpdate, SessionToolView } from './types.ts';
export { SESSION_CONTROL_TOOL_IDS, SESSION_CONTROL_TOOL_NAMES_ZH, SESSION_TOOLS_LIST_NAME_ZH, SESSION_TOOLS_LIST_TOOL, SESSION_TOOLS_UPDATE_NAME_ZH, SESSION_TOOLS_UPDATE_TOOL, } from './session-tool-ids.ts';
/** The Host operations the two tools delegate to. */
export interface SessionToolHost {
    /**
     * Read one live session's tool page.
     * @param sessionId - target session identity.
     * @returns the rows the page renders and the ids an update may change.
     */
    sessionToolView(sessionId: string): Promise<SessionToolView>;
    /**
     * Apply a validated batch of switches to one session.
     * @param sessionId - target session identity.
     * @param changes - tool ids and their next enablement.
     * @param editingMode - optional next state of 工具编辑模式 for the target.
     * @returns the accepted changes and the refreshed page.
     */
    updateSessionTools(sessionId: string, changes: readonly SessionToolChange[], editingMode?: boolean): Promise<SessionToolUpdate>;
    /**
     * Whether a calling session may execute one control tool in its next step.
     * @param sessionId - calling session identity.
     * @param toolId - one of the two control tool ids.
     * @returns true only while 工具编辑模式 is on and the tool is enabled.
     */
    sessionControlToolAvailable(sessionId: string, toolId: string): boolean;
}
/** A refused session tool call with its stable code. */
export declare class SessionToolError extends HarnessError {
    /**
     * @param code - stable refusal code.
     * @param message - model-actionable explanation.
     * @param options - standard `cause` chaining.
     */
    constructor(code: string, message: string, options?: ErrorOptions);
}
/**
 * Build the read-only view tool.
 * @param host - session tool face reader.
 * @returns the definition registered with `ctx.tools.register()`.
 */
export declare function buildSessionToolsListTool(host: SessionToolHost): ToolDefinition;
/**
 * Build the batch update tool.
 * @param host - session tool face reader and writer.
 * @returns the definition registered with `ctx.tools.register()`.
 */
export declare function buildSessionToolsUpdateTool(host: SessionToolHost): ToolDefinition;
/**
 * Register both session tools in an AgentToolRegistry included in `ctx.tools`.
 * Each Agent receives only the control tools its session's editing mode and
 * stored enablement allow. The registry is synced on Agent creation and after
 * every Host state change; a step captures the set that was current before it
 * started.
 * @param ctx - plugin context carrying the tools and agents services.
 * @param host - session tool face implementation.
 * @returns nothing.
 */
export declare function registerSessionTools(ctx: Context, host: SessionToolHost): void;
//# sourceMappingURL=session-tools.d.ts.map