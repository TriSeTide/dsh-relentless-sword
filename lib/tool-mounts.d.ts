/**
 * Per-session mounts for tools that are not part of the preset's static face.
 *
 * The tool packages stay ordinary plugins: they never know about RelentlessSword or a
 * session. RelentlessSword chooses their mount point. A suite mounted through an extended
 * agent context registers stable tool definitions there; every special suite
 * is mounted while the session is orchestrated, so a never-enabled name is
 * still callable and fails through the live pre-execute guard as
 * `UNKNOWN_TOOL` instead of being silently routed to another tool.
 *
 * @module @trisetide/relentless-sword/tool-mounts
 */
import type { Agent } from '@deepseek-ai/dsh-agent';
/** One tool id offered by a managed suite. */
export interface ManagedTool {
    /** Model-facing tool name. */
    readonly id: string;
    /** Chinese display label. */
    readonly nameZh: string;
}
/** One optional tool package and the tools it contributes. */
export interface ManagedSuite {
    /** Stable suite id. */
    readonly id: string;
    /** Package specifier resolved from the RelentlessSword package. */
    readonly module: string;
    /** Tools the suite may register. */
    readonly tools: readonly ManagedTool[];
    /** Services the suite needs before it can be mounted. */
    readonly requires: readonly string[];
    /**
     * Whether the package can register a subset through its config. When false
     * (the default), any already-present id means the whole suite is skipped:
     * otherwise its unconditional registration would collide with a preset row.
     */
    readonly partial?: boolean;
    /** Config passed when the suite is mounted. */
    readonly config: (wanted: readonly string[], present: ReadonlySet<string>) => Record<string, unknown> | undefined;
}
/** Optional suites RelentlessSword can mount inside one session. */
export declare const MANAGED_SUITES: readonly ManagedSuite[];
/** Every tool id a managed suite can provide. */
export declare const MANAGED_TOOL_IDS: ReadonlySet<string>;
/**
 * Own the per-session mounts. One instance belongs to the RelentlessSword Host service and
 * all of its work is disposed with the service.
 */
export declare class SessionToolMounts {
    private readonly sessions;
    private readonly loading;
    private readonly chains;
    private readonly failures;
    /** Names a RelentlessSword suite has ever mounted for one session. Retained across a mode off/on so a lingering definition is never reclassified as preset static. */
    private readonly ownedHistory;
    /**
     * Reconcile one Agent's managed tools. Every service-available suite mounts
     * for the session; toggling only changes the pre-execute gate.
     * @param agent - live Agent whose scope receives the tools.
     * @param orchestrated - whether 工具编辑模式 is active for the session.
     * @param enabled - explicitly enabled managed tool ids.
     */
    reconcile(agent: Agent, orchestrated: boolean, enabled: ReadonlySet<string>, official?: boolean): Promise<void>;
    /**
     * Dispose every mount owned by one session and wait until every suite fiber
     * has actually unregistered. The wait matters: a mode off/on cycle captures
     * preset statics before remounting, and a still-registered managed suite
     * would otherwise be mistaken for a preset-owned static row.
     * @param sessionId - session whose mounts are removed.
     * @returns after every suite fiber is disposed.
     */
    dispose(sessionId: string): Promise<void>;
    /**
     * Forget the session's mount history when its Agent is gone.
     * @param sessionId - session that will no longer be reconciled.
     */
    forget(sessionId: string): void;
    /**
     * Dispose every mount; called when the Host service unloads.
     * @returns after every session's suite fibers are disposed.
     */
    disposeAll(): Promise<void>;
    /** Tools currently registered by a suite mount for one session. */
    mounted(sessionId: string, suiteId: string): readonly string[];
    /** Whether this session's suite mounts, not a preset/static row, own a name. */
    owns(sessionId: string, toolId: string): boolean;
    /** Whether a RelentlessSword suite ever owned this name for the session. */
    everOwned(sessionId: string, toolId: string): boolean;
    /** Mount failure for one session/tool, when the optional package could not mount. */
    failure(sessionId: string, toolId: string): string | undefined;
    /** Resolve one suite's plugin, loading it at most once per process. */
    private plugin;
    /**
     * Apply the desired mount set for one Agent.
     * @param agent - live Agent.
     * @param orchestrated - mode gate.
     * @param enabled - explicit allow set.
     */
    private apply;
    /** Store one suite failure against every tool it would contribute. */
    private setFailure;
    /** Clear failure records for one session, or one suite of it. */
    private clearFailures;
}
//# sourceMappingURL=tool-mounts.d.ts.map