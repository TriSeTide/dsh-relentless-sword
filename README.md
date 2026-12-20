# relentless-sword · 无烬之剑

> **面向 DSH 的会话工具面插件**：按会话控制工具可见性、锁定预设工具并复用工具组。

## 这个插件是什么

这个插件把「一个会话里模型能看到、能调用哪些工具」变成可控、可审计、按会话生效的能力：它接管全局工具的会话级开关，锁定官方预设的静态工具，门控自定义预设的静态工具，按需为会话挂载可选工具包，并在会话内提供「工具」「预设」两个视图与一枚「工具编辑模式」胶囊。你可以在一台 DSH 实例上为不同会话配置不同工具集，而不改动全局配置。

## 用途

- **按会话裁剪工具**：普通模式下全局工具默认开启；开启工具编辑模式后默认全部关闭（仅保留预设静态锁定工具），可在单个会话内逐类开启，改动只影响该会话。
- **保护预设契约**：官方预设（`standard` / `minimal` / `ptc` / `cordis`）的静态工具锁定只读，避免误关导致预设行为损坏。
- **按会话启用可选工具**：自定义预设静态工具与可选工具包（文件、搜索、终端、后台任务、插件市场/管理器）可按会话门控，并失败关闭。
- **适合谁**：需要在同一 DSH 实例上为不同会话定制工具集的用户；需要给模型一个可控、可审计工具面的插件与集成开发者。
- **典型独立场景**：为「只读审查」会话关掉写入/终端；为「编码」会话开启文件、终端、后台任务；把常用组合保存成工具组，在其他会话一键复用；在会话创建前先选定工具编辑模式。

## 优势

- **会话级隔离**：开关状态按 `sessionId` 记录（`enabledTools` / `disabledTools`），一个会话的改动不影响其他会话。
- **失败关闭而非静默绕过**：被关闭或未启用的工具仍保留稳定声明，但调用返回 `UNKNOWN_TOOL`，不会悄悄路由到其他工具。
- **原子、串行持久化**：整份状态以「临时文件 + 单次 rename」写入并串行化，读者不会看到半写文档（见 `src/state.ts`）。
- **单一控制面**：不提供「全局/预设注入」开关，改变工具可见性的入口只有这套会话工具面，避免多处开关互相打架。
- **零凭据、零外部网络**：不读取或保存任何凭据、API Key 或 Token，无外呼；状态只落在本地 `stateDir`。

## 功能

### 工具面与可见性控制

| 工具来源 | 行为 |
|---|---|
| 官方预设静态工具 | 锁定只读、不可关闭；误关返回 `TOOL_STATIC_LOCKED`。 |
| 自定义预设静态工具 | 经 `tools/pre-execute` 门控；未启用则 schema 可见但执行返回 `UNKNOWN_TOOL`。 |
| 全局工具 | 通过 `tools.restrict()` 安装按会话 deny 掩码；关闭只影响本会话。 |
| 可选工具包 | 按会话按需挂载并注册稳定声明；未启用同样失败关闭。 |

### 会话内界面

- **「工具」视图**：按所属插件列出全局工具，远程插件工具单独成组；顶部静态卡片展示预设静态工具（只读、标注来源预设，不能关闭）；支持按插件分类全选、草稿修改后保存；「工具组预设」可新建 / 应用 / 删除，应用时立即逐个写入本会话的工具开关，不留下待保存草稿。
- **「预设」视图**：只读展示当前预设的静态工具、系统提示词全文与提示词文件预览。
- **「工具编辑模式」胶囊**：出现在会话头部工具区与新会话 Hero 区，用于开启/关闭本会话的工具编辑。每次开启都会清空本会话已启用的全局工具（预设静态锁定工具不受影响）；关闭时若正停留在被隐藏的「工具」/「预设」视图，面板自动切回会话聊天视图。

### 模型侧会话工具

| 工具 | 中文名 | 作用 |
|---|---|---|
| `session_tools_list` | 查看会话工具 | 读取当前会话的工具页（与「工具」视图同源，含可被人类切换的 `updatableToolIds`）。 |
| `session_tools_update` | 修改会话工具 | 批量应用 `{ toolId, enabled }`，或传 `editingMode` 开关工具编辑模式；预设静态行、官方预设阴影行、注册失败项与这两个工具自身永不可改。 |

两者都是普通全局注册并带 step 门控：仅当本会话开启工具编辑模式、且人类在该会话工具页启用了它们时才可见/可调；否则 schema 不暴露，直接调用返回 `UNKNOWN_TOOL`。

### 可选工具包

按会话按需挂载，均为标准 DSH 工具包：`tool-fs`（读 / 写 / 编辑 / 读图）、`tool-fs-search`（glob / grep）、`tool-bash`、`tool-pwsh`、`tool-jobs`（后台任务）、`plugin-market`、`plugin-manager`。

## 环境要求

| 依赖 | 版本 |
|---|---|
| DSH | `^0.3.0-rc.4` |
| Node.js | `^24.22.3 || >=26.13.1` |
| 宿主服务 | 挂载时需要 `agents`、`tools` 两个 Cordis 服务 |

本包是一个 Cordis 插件，随 `dsh.bundle.patch` 声明的一行 bundle 一起挂载/卸载。

## 安装

先选好目标 profile（下文的 `<profile>`）。

**从 GitHub 安装：**

```sh
dsh plugin --profile <profile> add github:TriSeTide/dsh-relentless-sword
```

**从 npm 安装：**

```sh
dsh plugin --profile <profile> add @trisetide/relentless-sword@0.1.4
```

**开发态本地安装（引用本地目录）：**

```sh
dsh plugin --profile <profile> add link:/absolute/path/to/relentless-sword
```

安装后，profile 的 `dependencies` 与 `dsh.profile.bundles` 会同时加入本包；两者需成对增删（由 `dsh plugin add` 负责）。

## 配置

插件配置只有一项，由 `cordis.patch.yml` 中的 bundle 行提供：

```yaml
- insert:
    - id: elysia-relentless-sword
      name: '@trisetide/relentless-sword'
      config:
        stateDir: !!js dshHomePath('relentless-sword')
```

| 字段 | 类型 | 说明 |
|---|---|---|
| `stateDir` | `string`（必填，绝对路径） | 存放工具面状态文档的目录。必须是绝对路径，否则加载时报 `STATE_INVALID`。默认取 `dshHomePath('relentless-sword')`。 |

bundle 行 id 为 `elysia-relentless-sword`，它同时挂载 Host 服务与 Web 页面。

## 使用

**UI 入口**

- **会话头部胶囊**：`conversation.session.header.utilities` 上的「工具编辑模式」开关（普通 / 编辑中）。
- **新会话 Hero 区**：`conversation.hero.options` 上的同一枚模式胶囊，可在会话创建前先选好模式。
- **两个会话视图**：会话视图标签条上的「工具」与「预设」。

**前置条件**：必须先打开「工具编辑模式」。未开启时，「工具」「预设」两个标签及其在「…」更多视图菜单中的条目隐藏，模型侧也不会暴露会话工具；若当前正停留在这些视图，界面回落到聊天视图。

**典型操作步骤**

1. 在会话头部打开「工具编辑模式」；此时除预设静态锁定工具外，所有全局工具均为关闭状态。
2. 切到「工具」视图，按需开关全局工具，点「保存」。
3. 如需复用，把当前选择「新建工具组」，之后在其他会话「应用」该工具组。
4. 切到「预设」视图只读核对当前预设的系统提示词。

> 范围：本插件只负责工具面；上下文事件、订阅、队列与注入日志不在本插件范围内。

## 数据与权限

- **状态文件**：`<stateDir>/relentless-sword-state.json`（文档版本 `1`）。保存：`sessions[].orchestrated`（工具编辑模式）、`sessions[].enabledTools` / `disabledTools`、以及共享的 `toolPresets`（工具组库）。写入采用「临时文件 + 单次 rename」的原子提交并串行化，读者不会看到半写状态；旧版遗留的上下文相关字段在读取时忽略、下次写入时丢弃。
- **凭据键**：无。本插件不读取、不保存任何凭据、API Key 或 Token。
- **网络**：无外部网络请求，也无 Server 推送（UI 在自身写入、跨面板浏览器事件与可见性变化时刷新）。
- **权限 / 审批**：工具开关均为用户显式操作；模型侧修改受「工具编辑模式 + 该会话显式启用」双重门控；被关闭的工具失败关闭为 `UNKNOWN_TOOL`；官方预设静态工具锁定不可关闭（`TOOL_STATIC_LOCKED`）；会话不在线或状态读写失败分别返回 `SESSION_NOT_FOUND` / `STATE_INVALID` / `STATE_WRITE_FAILED`。
- **目录要求**：`stateDir` 必须为绝对路径且可创建；目录不可用时在加载阶段直接报错，不静默降级。

## 开发

```sh
pnpm install
pnpm run typecheck
pnpm test
pnpm run build
pnpm run bundle
```

- `build`：`tsc` 产出 Host 半的 `lib/`。
- `bundle`：`tsdown` 产出浏览器半 `lib/client.js`（使用随包 vendored 的 DSH client bundle preset，位于 `build/`）。
- `test`：单元测试通过 AgentLoop testkit 挂载真实 DSH 工具注册表与会话作用域。

## English

[English README →](./README.en.md)

## License

MIT
