/**
 * Host entry of Elysium/Relentless-Sword: mount the session-scoped tool-panel
 * service. The browser half is declared by `dsh.client`; the Conversation view
 * talks to the `relentlessSword` Remote namespace served here.
 *
 * The plugin registers two model-facing session tool controls. Both are
 * ordinary global tools whose per-Agent availability depends on 工具编辑模式
 * and the calling session's explicit enablement; the plugin has no global/preset
 * switch and does not depend on a capability core.
 *
 * @module @trisetide/relentless-sword
 */
import type { Context } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import { type HostConfig } from './service.ts';
/** Cordis plugin name used by loader diagnostics. */
export declare const name = "relentless-sword";
/** Prerequisite services of the Host row. */
export declare const inject: string[];
/** Where the per-session document lives. */
export interface Config {
    /** Absolute directory holding the panel document. */
    stateDir: string;
}
/** Validation and defaults for {@link Config}. */
export declare const Config: z<Config>;
/**
 * Mount the Host and wait for its document.
 * @param ctx - host context carrying `agents` and `tools`.
 * @param config - state directory.
 * @throws when the state directory is unusable.
 */
export declare function apply(ctx: Context, config: Config): Promise<void>;
/**
 * Apply the documented defaults to a config the loader supplied.
 * @param config - validated or partial configuration.
 * @returns the resolved Host configuration.
 */
export declare function resolveConfig(config: Config): HostConfig;
export { RelentlessSword } from './service.ts';
export type { RelentlessSwordChange } from './service.ts';
export { SESSION_CONTROL_TOOL_IDS, SESSION_CONTROL_TOOL_NAMES_ZH, SESSION_TOOLS_LIST_NAME_ZH, SESSION_TOOLS_LIST_TOOL, SESSION_TOOLS_UPDATE_NAME_ZH, SESSION_TOOLS_UPDATE_TOOL, SessionToolError, buildSessionToolsListTool, buildSessionToolsUpdateTool, registerSessionTools, } from './session-tools.ts';
export type { SessionToolHost } from './session-tools.ts';
export type * from './types.ts';
//# sourceMappingURL=index.d.ts.map