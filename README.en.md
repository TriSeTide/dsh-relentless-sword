# relentless-sword · Relentless-Sword

> **A session tool face plugin for DSH**: control tool visibility per session, lock preset tools, and reuse tool groups.

## What this plugin is

This plugin makes "which tools the model can see and call in a session" controllable, auditable, and per-session: it takes over per-session switches for global tools, locks the static tools of official presets, gates the static tools of custom presets, mounts optional tool packages per session, and adds two session views (「Tools」 and 「Preset」) plus a 「Tool editing mode」 capsule. You can give different sessions different tool sets on one DSH instance without changing global configuration.

## Use cases

- **Trim tools per session**: in normal mode global tools start on; turning tool editing mode on starts with every global tool off (only locked preset static tools stay), and switching tools on affects one session only.
- **Protect preset contracts**: the static tools of official presets (`standard` / `minimal` / `ptc` / `cordis`) are locked read-only, so they cannot be switched off by mistake.
- **Enable optional tools per session**: custom-preset static tools and optional tool packages (files, search, terminal, background jobs, plugin market/manager) are gated per session and fail closed.
- **Who it is for**: users who need per-session tool sets on one DSH instance, and plugin/integration developers who need a controllable, auditable tool face for the model.
- **Typical standalone scenarios**: turn off write/terminal tools for a "read-only review" session; turn on file, terminal, and background-job tools for a "coding" session; save a common combination as a tool group and apply it in other sessions; choose the tool editing mode before a session is created.

## Advantages

- **Session isolation**: switch state is recorded per `sessionId` (`enabledTools` / `disabledTools`); one session's change does not affect others.
- **Fail closed, never silent bypass**: a closed or not-enabled tool keeps its stable declaration but returns `UNKNOWN_TOOL` when called, rather than silently routing elsewhere.
- **Atomic, serialized persistence**: the whole state document is written via a temp file plus a single rename and serialized, so readers never see a half-written file (see `src/state.ts`).
- **One control surface**: there is no "global/preset injection" switch; the session tool face is the only place that changes tool visibility, so switches cannot fight each other.
- **No credentials, no outbound network**: reads and stores no credentials, API keys, or tokens, makes no outbound calls, and keeps state only in the local `stateDir`.

## Features

### Tool face and visibility control

| Tool source | Behavior |
|---|---|
| Official preset static tools | Locked read-only, cannot be switched off; an attempt returns `TOOL_STATIC_LOCKED`. |
| Custom preset static tools | Gated through `tools/pre-execute`; when not enabled the schema stays visible but execution returns `UNKNOWN_TOOL`. |
| Global tools | A per-session deny mask is installed via `tools.restrict()`; switching one off affects this session only. |
| Optional tool packages | Mounted per session with stable declarations; not enabled also fails closed. |

### In-session UI

- **Tools view**: lists global tools by owning plugin, with remote-plugin tools in their own group; a static card shows the preset's static tools (read-only, with source preset, cannot be switched off); plugin-wide bulk selection, draft edits then save; 「Tool group presets」 can be created / applied / deleted, and applying one immediately writes the session's switches without leaving an unsaved draft.
- **Preset view**: read-only current preset static tools, the system prompt, and a prompt-file preview.
- **Tool editing mode capsule**: on the session header utilities and the new-session Hero, toggling tool editing for this session. Turning it on clears the session's enabled global tools (locked preset static tools stay); turning it off while the Tools or Preset view is showing returns the panel to the session chat view.

### Model-facing session tools

| Tool | Purpose |
|---|---|
| `session_tools_list` | Read the session's tool page (same source as the Tools view; reports `updatableToolIds`). |
| `session_tools_update` | Apply a batch of `{ toolId, enabled }`, or toggle `editingMode`. Preset static rows, official-preset shadowed rows, failed registrations, and the two tools themselves are never editable. |

Both are ordinary global registrations with a step gate: visible and callable only while the session has tool editing mode on and the human enabled them on that session's tool page; otherwise the schema is absent and a direct call returns `UNKNOWN_TOOL`.

### Optional tool packages

Mounted per session as standard DSH tool packages: `tool-fs` (read / write / edit / read image), `tool-fs-search` (glob / grep), `tool-bash`, `tool-pwsh`, `tool-jobs` (background jobs), `plugin-market`, `plugin-manager`.

## Requirements

| Dependency | Version |
|---|---|
| DSH | `^0.3.0-rc.4` |
| Node.js | `^24.22.3 || >=26.13.1` |
| Host services | `agents` and `tools` (Cordis) |

This is a Cordis plugin mounted through the single bundle row declared by `dsh.bundle.patch`.

## Installation

Pick a target profile (`<profile>` below).

**From GitHub:**

```sh
dsh plugin --profile <profile> add github:TriSeTide/dsh-relentless-sword
```

**From npm:**

```sh
dsh plugin --profile <profile> add @trisetide/relentless-sword@0.1.4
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
      name: '@trisetide/relentless-sword'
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

**Prerequisite**: tool editing mode must be on. While it is off, the 「Tools」 and 「Preset」 tabs and their rows in the View "more" menu are hidden and the model-facing session tools are not exposed; a session currently on one of those views falls back to chat.

**Typical flow**

1. Turn on tool editing mode in the session header; every global tool starts off except locked preset static tools.
2. Open the Tools view, switch global tools on or off, and Save.
3. To reuse a selection, create a tool group and apply it in another session.
4. Open the Preset view to check the current preset's system prompt read-only.

> Scope: this plugin only owns the tool face; context events, subscriptions, queues, and the injection log are outside its scope.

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

## 中文

[中文 README →](./README.md)

## License

MIT
