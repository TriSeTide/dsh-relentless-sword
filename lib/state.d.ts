/**
 * The session-scoped state document: orchestration mode, enabled/disabled
 * tools, and the shared tool-group preset library.
 *
 * Every mutation rewrites the whole document through a temporary file and one
 * rename, so a reader never observes a partial write. Mutations are serialized
 * because a tool switch and a mode change can interleave on the event loop.
 *
 * The document stays at version 1. Fields written by older builds for the
 * context bus (per-session `contexts`/`events`, top-level `queues`) are ignored
 * on read and dropped on the next write; they are not migrated.
 *
 * @module @trisetide/relentless-sword/state
 */
import type { SessionStateRecord, SessionToolChange, ToolPresetEntry } from './types.ts';
/** File name of the panel document inside the configured state directory. */
export declare const DOCUMENT_FILE_NAME = "relentless-sword-state.json";
/** Document generation this build writes and reads. */
export declare const DOCUMENT_VERSION = 1;
/** Persisted per-session state and the shared tool-preset library. */
export declare class RelentlessSwordStore {
    private document;
    private writing;
    private readonly file;
    private constructor();
    /**
     * Open (or create) the document in one state directory.
     * @param stateDir - absolute directory holding the document.
     * @returns the opened store.
     * @throws RelentlessSwordError `STATE_INVALID` when the directory is relative or the document is unreadable.
     */
    static open(stateDir: string): Promise<RelentlessSwordStore>;
    /** ISO timestamp of the last committed write. */
    get updatedAt(): string;
    /** Every session id the document knows. */
    sessionIds(): readonly string[];
    /** One session's panel state; an unknown session reads as empty. */
    session(sessionId: string): SessionStateRecord;
    /** Whether 工具编辑模式 is active for one session. */
    orchestrated(sessionId: string): boolean;
    /**
     * Turn 工具编辑模式 on or off for one session. Enabling starts from a clean
     * face: only preset static tools stay on, and every dynamic tool must be
     * switched on explicitly for this session.
     * @param sessionId - target session.
     * @param enabled - true starts a clean editing face; false releases the mask.
     * @returns after the document is durable.
     */
    setOrchestrated(sessionId: string, enabled: boolean): Promise<void>;
    /** Explicitly allowed global tool ids of one session. */
    enabledTools(sessionId: string): readonly string[];
    /** Global tool ids one session disabled. */
    disabledTools(sessionId: string): readonly string[];
    /**
     * Switch one global tool for one session.
     * @param sessionId - target session.
     * @param toolId - global tool id.
     * @param enabled - false disables it for this session.
     * @returns after the document is durable.
     */
    setTool(sessionId: string, toolId: string, enabled: boolean): Promise<void>;
    /**
     * Switch several global tools for one session in a single document commit.
     * Changes are applied in call order; duplicate ids are the caller's
     * responsibility because the model-facing update rejects them first.
     * @param sessionId - target session.
     * @param changes - tool ids and their next enablement.
     * @returns after the document is durable.
     */
    setTools(sessionId: string, changes: readonly SessionToolChange[]): Promise<void>;
    /** Saved tool selections, in creation order. */
    toolPresets(): readonly ToolPresetEntry[];
    /**
     * Save one named tool selection.
     * @param name - operator-provided display name.
     * @param tools - dynamic tool ids the preset switches on.
     * @returns the committed preset.
     * @throws RelentlessSwordError `STATE_INVALID` for an empty name or selection.
     */
    createToolPreset(name: string, tools: readonly string[]): Promise<ToolPresetEntry>;
    /**
     * Delete one saved tool selection.
     * @param id - preset identity.
     * @returns after the document is durable.
     */
    deleteToolPreset(id: string): Promise<void>;
    /**
     * Serialize and persist one document generation.
     * @param next - the next document.
     * @returns after the rename settles.
     */
    private commit;
}
//# sourceMappingURL=state.d.ts.map