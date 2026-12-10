# @elysium/relentless-sword

**Elysium/Relentless-Sword · 无烬之剑 —— ElyH 的会话工具面（session tool face）插件。**

[English README →](./README.en.md)

> **套件说明**：本插件是 [Elysium-Harness](https://github.com/TriSeTide/Elysium-Harness)（ElyH）套件的一部分；在父仓库 [TriSeTide/Elysium-Harness](https://github.com/TriSeTide/Elysium-Harness) 中配合整套 ElyH 插件使用效果最佳。

## 简介

Relentless-Sword 负责一个会话里“模型能看到、能调用哪些工具”这一件事，把分散的工具控制收拢到唯一入口：

- **统一工具面**：锁定官方预设（standard / minimal / ptc / cordis）的静态工具，门控自定义预设的静态工具，并挂载受管的扩展工具套件，避免重复注册与互相覆盖。
- **两块会话视图**：在会话里提供「工具」「预设」两个原生视图，外加会话头部的「工具编辑模式」胶囊，让用户按会话开关工具、复用工具组预设、只读查看预设提示词。
- **稳定声明 + 分步门控**：向模型暴露稳定的工具声明；被关闭的工具在 schema 中仍可见，但直接调用会失败关闭为 `UNKNOWN_TOOL`，不会静默执行。
- **无全局开关**：本插件不提供“全局/预设注入”开关，改变工具可见性的唯一位置就是这套会话工具面。
- **职责边界清晰**：上下文事件、订阅、队列、注入日志属于 `@elysium/daybreak-sentinel`；本插件只做工具面。

## 环境要求

| 依赖 | 版本 |
|---|---|
| DSH | `>=0.2.2-rc.5 <0.3.0`（运行时 0.2.2-rc.5 基线） |
| Node.js | `>=24.9.0` |
| 宿主服务 | 挂载时需要 `agents`、`tools` 两个 Cordis 服务 |

本包是一个 Cordis 插件，随 `dsh.bundle.patch` 声明的一行 bundle 一起挂载/卸载。

## 安装

先选好目标 profile（下文的 `<profile>`）。

**从 npm 安装（发布后）：**

```sh
dsh plugin --profile <profile> add @elysium/relentless-sword@0.1.0
```

**从 GitHub 安装：**

```sh
dsh plugin --profile <profile> add github:TriSeTide/dsh-relentless-sword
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
      name: '@elysium/relentless-sword'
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

**前置条件**：必须先打开「工具编辑模式」。未开启时，「工具」「预设」两个标签隐藏，模型侧也不会暴露会话工具。

**「工具」视图**

- 按分类列出全局工具：「DSH 基础工具」与「其他全局工具」。
- 顶部静态卡片展示预设提供的静态工具（只读、标注来源预设，不能关闭）。
- 支持按分类一键选择、草稿修改后保存；改动只影响当前会话。
- 「工具组预设」：把当前已开启的工具存成命名工具组，供其他会话一键应用（可新建 / 应用 / 删除）。

**「预设」视图**

- 展示当前预设的静态工具、系统提示词全文与提示词文件预览（只读）。

**模型侧工具（普通全局注册，分步门控）**

| 工具 | 中文名 | 作用 |
|---|---|---|
| `session_tools_list` | 查看会话工具 | 读取当前会话的工具页（与「工具」视图同源，含可被人类切换的动态行 `updatableToolIds`）。 |
| `session_tools_update` | 修改会话工具 | 批量应用 `{ toolId, enabled }`；也可传 `editingMode` 开关工具编辑模式。预设静态行、官方预设阴影行、注册失败项与这两个工具自身永不可改。 |

两者都是普通全局注册，带 step 时条件：仅当该会话开启工具编辑模式、且人类在该会话工具页启用了它们时才可见/可调；否则 schema 不暴露，直接调用返回 `UNKNOWN_TOOL`。

**典型操作步骤**

1. 在会话头部打开「工具编辑模式」。
2. 切到「工具」视图，按需开关全局工具，点「保存」。
3. 如需复用，把当前选择「新建工具组」，之后在其他会话「应用」该工具组。
4. 切到「预设」视图只读核对当前预设的系统提示词。

> 「事件」「日志」等上下文视图属于 `@elysium/daybreak-sentinel`，不由本插件注册，也不受本插件的模式开关影响。

## 数据与权限

- **状态文件**：`<stateDir>/relentless-sword-state.json`（文档版本 `1`）。保存：`sessions[].orchestrated`（工具编辑模式）、`sessions[].enabledTools` / `disabledTools`、以及共享的 `toolPresets`（工具组库）。写入采用“临时文件 + 单次 rename”的原子提交并串行化，读者不会看到半写状态；旧版遗留的上下文相关字段在读取时忽略、下次写入时丢弃。
- **凭据键**：无。本插件不读取、不保存任何凭据、API Key 或 Token。
- **网络**：无外部网络请求，也无 Server 推送（UI 在自身写入、跨面板浏览器事件与可见性变化时刷新）。
- **权限 / 审批**：工具开关均为用户显式操作；模型侧修改受“工具编辑模式 + 该会话显式启用”双重门控；被关闭的工具失败关闭为 `UNKNOWN_TOOL`；官方预设静态工具锁定不可关闭（`TOOL_STATIC_LOCKED`）；会话不在线或状态读写失败分别返回 `SESSION_NOT_FOUND` / `STATE_INVALID` / `STATE_WRITE_FAILED`。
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

---

[English README →](./README.en.md)
