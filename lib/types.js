/**
 * Wire and persistence types of the session-scoped tool panel.
 *
 * Types only: no runtime code, so the browser half can import this module
 * without pulling Host dependencies, and every value here is JSON-serializable
 * because it crosses the Remote channel or is written to the state document.
 *
 * There is one scope: the current session. A preset's static tools are locked
 * rows; every globally registered tool is a dynamic row that the session may
 * disable. Preset-level scope rows do not exist.
 *
 * @module @trisetide/relentless-sword/types
 */
export {};
//# sourceMappingURL=types.js.map