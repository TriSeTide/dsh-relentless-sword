# @elysium/relentless-sword

**Elysium/Relentless-Sword — the session tool face plugin for ElyH.**

[中文 README →](./README.md)

> **Suite note**: This plugin is part of the [Elysium-Harness](https://github.com/TriSeTide/Elysium-Harness) (ElyH) suite. It works best in the parent repository [TriSeTide/Elysium-Harness](https://github.com/TriSeTide/Elysium-Harness) together with the full set of ElyH plugins.

## Overview

Relentless-Sword owns one question inside a session: which tools the model can see and call. It collects scattered tool control into a single surface:

- **One tool face**: locks the static tools of official presets (standard / minimal / ptc / cordis), gates custom-preset static tools, and mounts managed tool suites without duplicate registrations.
- **Two session views**: a 「Tools」 view and a 「Preset」 view, plus a header capsule for tool editing mode.
- **Stable declarations, step-gated**: closed tools stay visible in the schema but fail closed with `UNKNOWN_TOOL` when called, never silently executing.
- **No global switch**: the session tool face is the only place that changes tool visibility.
- **Clear boundary**: context events, subscriptions, queues, and the injection log belong to `@elysium/daybreak-sentinel`, not to this plugin.

## Requirements

| Dependency | Version |
|---|---|
| DSH | `>=0.2.2-rc.5 <0.3.0` |
| Node.js | `>=24.9.0` |
| Host services | `agents` and `tools` (Cordis) |

This is a Cordis plugin mounted through the single bundle row declared by `dsh.bundle.patch`.

## Installation

Pick a target profile (`<profile>` below).

**From npm (once published):**

```sh
dsh plugin --profile <profile> add @elysium/relentless-sword@0.1.0
```

**From GitHub:**

```sh
dsh plugin --profile <profile> add github:TriSeTide/dsh-relentless-sword
```

**Local development (link a directory):**

```sh
dsh plugin --profile <profile> add link:/absolute/path/to/relentless-sword
```

`dsh plugin add` adds the package to both the profile `dependencies` and `dsh.profile.bundles`; add and remove them together.

## Configuration

The plugin has exactly one option, supplied by its bundle row in `cordis.patch.yml`:

```yaml
- insert:
    - id: elysia-relentless-sword
      name: '@elysium/relentless-sword'
      config:
        stateDir: !!js dshHomePath('relentless-sword')
```

| Field | Type | Description |
|---|---|---|
| `stateDir` | `string` (required, absolute) | Directory holding the tool-face state document. Must be absolute, otherwise loading fails with `STATE_INVALID`. Defaults to `dshHomePath('relentless-sword')`. |

The bundle row id is `elysia-relentless-sword`; it mounts both the Host service and the Web page.

## Usage

**UI entry points**

- **Session header capsule**: the 「Tool editing mode」 toggle (Normal / Editing) on `conversation.session.header.utilities`.
- **New-session Hero**: the same capsule on `conversation.hero.options`, so the mode can be chosen before a session exists.
- **Two session views**: the 「Tools」 and 「Preset」 tabs in the conversation tab strip.

**Prerequisite**: tool editing mode must be on. While it is off, the 「Tools」 and 「Preset」 tabs are hidden and the model-facing session tools are not exposed.

**Tools view**

- Global tools by category: 「DSH base tools」 and 「Other global tools」.
- A static card lists the preset's static tools (read-only, with source preset, cannot be switched off).
- Category-wide bulk selection, draft edits, then save; changes affect only the current session.
- **Tool group presets**: save the current selection as a named group and apply it in other sessions (create / apply / delete).

**Preset view**

- Read-only: the current preset's static tools, the system prompt, and a prompt-file preview.

**Model-facing tools (ordinary global registrations, step-gated)**

| Tool | Purpose |
|---|---|
| `session_tools_list` | Read the session's tool page (same source as the Tools view; reports `updatableToolIds`). |
| `session_tools_update` | Apply a batch of `{ toolId, enabled }`, or toggle `editingMode`. Preset static rows, official-preset shadowed rows, failed registrations, and the two tools themselves are never editable. |

Both are visible and callable only while the session has tool editing mode on and the human enabled the tool on that session's page; otherwise the schema is absent and a direct call fails as `UNKNOWN_TOOL`.

**Typical flow**

1. Turn on tool editing mode in the session header.
2. Open the Tools view, switch global tools on or off, and Save.
3. To reuse a selection, create a tool group and apply it in another session.
4. Open the Preset view to check the current preset's system prompt read-only.

> Context views such as 「Events」 and 「Log」 belong to `@elysium/daybreak-sentinel`; they are registered independently and are not affected by this plugin's mode switch.

## Data and permissions

- **State file**: `<stateDir>/relentless-sword-state.json` (document version `1`): `sessions[].orchestrated`, `sessions[].enabledTools` / `disabledTools`, and the shared `toolPresets`. Writes are atomic (temp file + single rename) and serialized; legacy context fields are ignored on read and dropped on the next write.
- **Credentials**: none. The plugin reads and stores no credentials, API keys, or tokens.
- **Network**: no outbound requests and no server push; the UI refreshes on its own writes, cross-panel browser events, and visibility changes.
- **Permissions / approval**: tool switches are explicit user actions; model-side changes are double-gated by tool editing mode and per-session enablement; closed tools fail closed as `UNKNOWN_TOOL`; official preset static tools are locked (`TOOL_STATIC_LOCKED`). Missing sessions and state failures surface as `SESSION_NOT_FOUND` / `STATE_INVALID` / `STATE_WRITE_FAILED`.
- **Directory**: `stateDir` must be absolute and creatable; an unusable directory fails loudly at load rather than degrading silently.

## Development

```sh
pnpm install
pnpm run typecheck
pnpm test
pnpm run build
pnpm run bundle
```

- `build`: `tsc` emits the Host half into `lib/`.
- `bundle`: `tsdown` emits the browser half `lib/client.js` using the DSH client bundle preset vendored under `build/`.
- `test`: unit tests mount the real DSH tool registry and Agent scope through the AgentLoop testkit.

---

[中文 README →](./README.md)
