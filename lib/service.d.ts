/**
 * The Host service: session-scoped tool restrictions, static-tool locks, the
 * managed tool mounts, the model-facing special-tool face, and the tool-panel
 * snapshot.
 *
 * It registers no tools of its own. It pulls the real global tool definitions
 * from `ctx.tools`, and for every live Agent installs the stored `deny` mask
 * with the real `tools.restrict()` API. Preset-owned static tools stay visible
 * and locked; the panel never writes them.
 *
 * @module @trisetide/relentless-sword/service
 */
import type { Context } from '@deepseek-ai/cordis';
import { TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import type { CapabilitySnapshot, SessionToolChange, SessionToolUpdate, SessionToolView, ToolPresetEntry } from './types.ts';
declare module '@deepseek-ai/cordis' {
    interface Context {
        relentlessSword: RelentlessSword;
    }
    interface Events {
        /**
         * A session's tool surface changed.
         * @param change - what changed and which session it applies to.
         * @mode emit
         */
        'relentless-sword/change'(change: RelentlessSwordChange): undefined;
    }
}
/** One observable change to a session's tool surface. */
export interface RelentlessSwordChange {
    /** Which kind of change happened. */
    readonly action: 'setTool' | 'setMode' | 'catalog' | 'toolPresets' | 'restriction';
    /** Session the change applies to; absent for the shared tool-preset library. */
    readonly sessionId?: string;
    /** Tool id the change names. */
    readonly id?: string;
    /** Enablement the change set, when it set one. */
    readonly enabled?: boolean;
}
/** Resolved Host configuration. */
export interface HostConfig {
    /** Absolute directory holding the state document. */
    readonly stateDir: string;
}
/**
 * Host-side owner of the session tool panel.
 *
 * Construction registers the service and starts the state document; Remote
 * callers await {@link ready} first, so a snapshot never observes a half-built
 * runtime.
 */
export declare class RelentlessSword extends TypertRemoteService {
    /** Prerequisite services of the Host row. */
    static inject: string[];
    /** Resolves once the document is open and the stored masks are installed. */
    readonly ready: Promise<void>;
    private store;
    private readonly restrictions;
    private readonly presetStaticIds;
    private readonly toolMounts;
    private readonly faceContexts;
    private readonly controlGuards;
    private readonly faceToolIds;
    private readonly toolNames;
    private reconciling;
    /** @param ctx - Host context carrying `agents` and `tools`. */
    private readonly config;
    /**
     * @param ctx - Host context carrying `agents` and `tools`.
     * @param config - state directory.
     */
    constructor(ctx: Context, config: HostConfig);
    /**
     * Supply the panel-only Chinese name for any tool.
     * @param toolId - model-facing tool id.
     * @param nameZh - short Chinese display name.
     * @returns a disposer that restores the previous hint.
     */
    registerToolName(toolId: string, nameZh: string): () => void;
    /**
     * Read the session's tool surface.
     * @param sessionId - the session whose view renders the panel.
     * @returns the snapshot the panel renders.
     * @throws RelentlessSwordError `SESSION_NOT_FOUND` when no live Agent owns the id.
     */
    list(sessionId: string): Promise<CapabilitySnapshot>;
    /**
     * Render the system prompt the active session actually assembles.
     * @param sessionId - target session.
     * @returns the rendered prompt, or an empty string when no prompt service is mounted.
     */
    readSystemPrompt(sessionId: string): Promise<string>;
    /**
     * Turn 工具编辑模式 on or off for one session.
     * @param sessionId - target session.
     * @param enabled - true installs the session tool mask, false releases it.
     * @returns after the document write is durable and the mask is reconciled.
     */
    getMode(sessionId: string): Promise<boolean>;
    setMode(sessionId: string, enabled: boolean): Promise<void>;
    /**
     * Enable or disable one global tool for one session.
     * @param sessionId - target session.
     * @param toolId - global tool id.
     * @param enabled - false removes it from this session's next step.
     * @returns after the document write is durable and the mask is reinstalled.
     * @throws RelentlessSwordError `TOOL_UNKNOWN`, `TOOL_STATIC_LOCKED`, or `MODE_REQUIRED`.
     */
    setTool(sessionId: string, toolId: string, enabled: boolean): Promise<void>;
    /**
     * Read one live session's tool page for the model-facing view tool.
     * @param sessionId - target session identity.
     * @returns the rows the page renders and the ids an update may change.
     * @throws RelentlessSwordError `SESSION_NOT_FOUND` when no live Agent owns the id.
     */
    sessionToolView(sessionId: string): Promise<SessionToolView>;
    /**
     * Apply a validated batch of tool switches for the model-facing update tool.
     * Every id is checked against the target session's rendered tool page before
     * a single document commit, so a bad id rejects the whole batch.
     * @param sessionId - target session identity.
     * @param changes - tool ids and their next enablement.
     * @param editingMode - optional next state of 工具编辑模式; when supplied alone it only toggles the mode.
     * @returns the accepted changes and the refreshed page.
     * @throws RelentlessSwordError `MODE_REQUIRED`, `TOOL_CHANGE_INVALID`, or `TOOL_NOT_EDITABLE`.
     */
    updateSessionTools(sessionId: string, changes: readonly SessionToolChange[], editingMode?: boolean): Promise<SessionToolUpdate>;
    /**
     * Whether a calling session may execute one model-facing control tool in its
     * next step. The check is intentionally independent of the registration:
     * registration makes the tool known, this gate decides whether a session may
     * see or call it.
     * @param sessionId - calling session identity.
     * @param toolId - one of the two control tool ids.
     * @returns true only while 工具编辑模式 is on and the tool is enabled.
     */
    sessionControlToolAvailable(sessionId: string, toolId: string): boolean;
    /**
     * Save one named tool selection.
     * @param name - operator-provided display name.
     * @param tools - dynamic tool ids the preset switches on.
     * @returns the committed preset.
     */
    createToolPreset(name: string, tools: readonly string[]): Promise<ToolPresetEntry>;
    /**
     * Delete one named tool selection.
     * @param id - preset identity.
     * @returns after the document write is durable.
     */
    deleteToolPreset(id: string): Promise<void>;
    /** Open the document, install stored masks, and attach the Agent listeners. */
    private start;
    /**
     * Register the durable model-facing tool face. Developer messages are a
     * UI/history channel; this context is the copy the provider actually sends
     * on every request, so the model cannot mistake the advertised schema for the
     * enabled set. It remains present while tool-editing mode is off so the model
     * always knows the actual default surface after a mode change.
     */
    private installFaceContext;
    private faceContextText;
    /**
     * Build the current model-facing tool surface. This is the same surface the
     * panel renders: locked preset tools, global tools, and managed extension
     * tools, with their actual session enablement and mount failure state.
     * @param agent - live Agent whose scope is read.
     * @returns the face rows in stable order.
     */
    private faceTools;
    /** Reinstall every live Agent's stored deny mask and managed mounts when they differ. */
    private reconcile;
    /**
     * Capture the preset-owned static tool ids before any managed suite is
     * mounted into the Agent scope. A later mount must not be mistaken for a
     * preset row.
     * @param agent - live Agent whose scope is read.
     */
    private capturePresetStatics;
    /**
     * Install one Agent's stored deny mask.
     * @param agent - live Agent whose scope receives the restriction.
     */
    private applyRestriction;
    /** Lift every installed restriction owned by this plugin. */
    private disposeRestrictions;
    /**
     * Project one session snapshot onto the model-facing session tool view.
     * @param agent - the live Agent behind the session.
     * @returns the exact tool page rows and the model-editable ids.
     */
    private buildSessionToolView;
    /**
     * Compose one session's tool-panel snapshot.
     * @param agent - the live Agent behind the session.
     * @returns the snapshot the panel renders.
     */
    private buildSnapshot;
    /** Every entry the unscoped tool root exposes, keyed by name. */
    private globalDefinitions;
    /**
     * Every definition one Agent resolves: globals plus its preset's scoped rows.
     * @param agent - live Agent whose scope is read.
     */
    private agentDefinitions;
    /**
     * Resolve the live Agent behind one session.
     * @param sessionId - session identity.
     * @returns the live Agent.
     * @throws RelentlessSwordError `SESSION_NOT_FOUND` when no Agent owns the id.
     */
    private requireAgent;
    private agentOf;
    private requireStore;
    private emit;
}
//# sourceMappingURL=service.d.ts.map