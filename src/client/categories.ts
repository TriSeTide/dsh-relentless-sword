/**
 * Plugin categories for the dynamic tool list. The Host reports one flat
 * universe and its tool registry carries no plugin ownership, so the panel maps
 * known tool families to the plugin that registers them; unrecognized rows fall
 * back to Other instead of being folded into an unrelated plugin. Remote tools
 * stay in the remote plugin's group and Ayla MCP tools stay with Trickster.
 * Order is stable and each category is independently collapsible.
 *
 * @module @trisetide/relentless-sword/client/categories
 */

import type { ToolEntry } from './types.ts'
import type { ControlPanelLocaleKey } from './locales.ts'

/** One plugin category of dynamic tools. */
export interface ToolCategory {
  /** Stable category id used for collapse state and DOM markers. */
  readonly id: string
  /** Locale key of the category title. */
  readonly label: ControlPanelLocaleKey
  /** Members in source order. */
  readonly tools: readonly ToolEntry[]
}

/** Display order; `other` always last. */
const ORDER = [
  'dsh',
  'billion-context',
  'daybreak-sentinel',
  'flawless-ego',
  'hoarding-calico',
  'relentless-sword',
  'trickster-contraption',
  'ds-harness-remote',
  'mcp',
  'other',
] as const

const LABELS: Readonly<Record<string, ControlPanelLocaleKey>> = {
  dsh: 'categoryDshBase',
  'billion-context': 'categoryBillionContext',
  'daybreak-sentinel': 'categoryDaybreakSentinel',
  'flawless-ego': 'categoryFlawlessEgo',
  'hoarding-calico': 'categoryHoardingCalico',
  'relentless-sword': 'categoryRelentlessSword',
  'trickster-contraption': 'categoryTricksterContraption',
  'ds-harness-remote': 'categoryRemotePlugin',
  mcp: 'categoryMcp',
  other: 'categoryOther',
}

/** Tools registered by the DSH base bundles rather than an optional plugin. */
const DSH_BASE_TOOL_IDS: ReadonlySet<string> = new Set([
  'working_directory',
  'exit_plan_mode',
  'read',
  'write',
  'edit',
  'apply_patch',
  'read_image',
  'glob',
  'grep',
  'bash',
  'pwsh',
  'job_list',
  'job_output',
  'job_kill',
  'team_task_create',
  'team_task_get',
  'team_task_list',
  'team_task_update',
  'todo_write',
  'workflow',
  'schedule_create',
  'schedule_list',
  'schedule_view',
  'schedule_edit',
  'subagent',
  'subagent_fork',
  'list_agents',
  'wait_agent',
  'send_message',
  'list_subagent_models',
  'interrupt_agent',
  'ask_user_question',
  'create_goal',
  'get_goal',
  'update_goal',
  'skill',
  'plugin_manager',
  'plugin_market',
  'cordis_inspect',
  'cordis_inspect_list',
  'cordis_inspect_query',
  'web_search',
  'web_fetch',
  'document_render',
  'document_convert',
  'document_recalculate',
  'present',
])

const BILLION_CONTEXT_TOOL_IDS: ReadonlySet<string> = new Set([
  'compress',
  'decompress',
  'search_context',
  'acp_status',
  'acp_cache',
  'acp_read_original_image',
])

const DAYBREAK_SENTINEL_TOOL_IDS: ReadonlySet<string> = new Set([
  'absence_create',
  'timer_create',
  'context_list',
  'context_cancel',
  'event_rule_create',
  'event_rule_test',
  'session_create',
  'session_list',
  'session_send',
])

const FLAWLESS_EGO_TOOL_IDS: ReadonlySet<string> = new Set([
  'preset_create',
  'preset_list',
])

const HOARDING_CALICO_TOOL_IDS: ReadonlySet<string> = new Set([
  'channel_reply',
])

const RELENTLESS_SWORD_TOOL_IDS: ReadonlySet<string> = new Set([
  'session_tools_list',
  'session_tools_update',
])

const MCP_TOOL_IDS: ReadonlySet<string> = new Set([
  'list_mcp_resources',
  'list_mcp_resource_templates',
  'read_mcp_resource',
])

const REMOTE_TOOL_PREFIX = 'remote_'
const AYLA_MCP_TOOL_PREFIX = 'mcp__ayla__'
const MCP_TOOL_PREFIX = 'mcp__'

/**
 * Plugin category of one tool id.
 * @param id - tool id.
 * @returns its plugin category, or `other`.
 */
export function categoryOfTool(id: string): string {
  if (id.startsWith(AYLA_MCP_TOOL_PREFIX)) return 'trickster-contraption'
  if (MCP_TOOL_IDS.has(id) || id.startsWith(MCP_TOOL_PREFIX)) return 'mcp'
  if (id.startsWith(REMOTE_TOOL_PREFIX)) return 'ds-harness-remote'
  if (DSH_BASE_TOOL_IDS.has(id)) return 'dsh'
  if (BILLION_CONTEXT_TOOL_IDS.has(id)) return 'billion-context'
  if (DAYBREAK_SENTINEL_TOOL_IDS.has(id)) return 'daybreak-sentinel'
  if (FLAWLESS_EGO_TOOL_IDS.has(id)) return 'flawless-ego'
  if (HOARDING_CALICO_TOOL_IDS.has(id)) return 'hoarding-calico'
  if (RELENTLESS_SWORD_TOOL_IDS.has(id)) return 'relentless-sword'
  return 'other'
}

/**
 * Group dynamic tools by owning plugin, preserving the configured order.
 * @param tools - dynamic tools of the current scope, already shadow-filtered.
 * @returns non-empty categories with their members.
 */
export function toolCategories(tools: readonly ToolEntry[]): readonly ToolCategory[] {
  const buckets = new Map<string, ToolEntry[]>()
  for (const tool of tools) {
    const id = categoryOfTool(tool.id)
    const bucket = buckets.get(id) ?? []
    bucket.push(tool)
    buckets.set(id, bucket)
  }
  return ORDER.flatMap((id) => {
    const members = buckets.get(id)
    if (members === undefined || members.length === 0) return []
    return [{ id, label: LABELS[id] ?? 'categoryOther', tools: members }]
  })
}
