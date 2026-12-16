/**
 * Functional categories for the dynamic tool list. The Host reports one flat
 * universe; the panel groups it by what each tool is for so a long list stays
 * navigable. Order is stable and each category is independently collapsible.
 *
 * @module @trisetide/relentless-sword/client/categories
 */

import type { ToolEntry } from './types.ts'
import type { ControlPanelLocaleKey } from './locales.ts'

/** One functional category of dynamic tools. */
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
  'files', 'terminal', 'tasks', 'agents', 'goals', 'context', 'office', 'plugins', 'web', 'other',
] as const

const LABELS: Readonly<Record<string, ControlPanelLocaleKey>> = {
  files: 'categoryFiles',
  terminal: 'categoryTerminal',
  tasks: 'categoryTasks',
  agents: 'categoryAgents',
  goals: 'categoryGoals',
  context: 'categoryContext',
  office: 'categoryOffice',
  plugins: 'categoryPlugins',
  web: 'categoryWeb',
  other: 'categoryOther',
}

/**
 * Tools the DSH base bundle registers globally. Preset-owned static rows are
 * reported separately as `origin: 'static'`; this list is the display split
 * between the base surface and optional packages (plugin market, Cordis
 * inspection, external MCP). The original panel derived the same split from the
 * `standard` preset's static face plus the base bundle's global rows.
 */
export const DSH_CORE_GLOBAL_TOOL_IDS: ReadonlySet<string> = new Set([
  'working_directory',
  'compress',
  'decompress',
  'search_context',
  'team_task_create',
  'team_task_get',
  'team_task_list',
  'team_task_update',
  'acp_status',
  'acp_cache',
  'acp_read_original_image',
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
  'skill',
  'list_subagent_models',
  'subagent',
  'subagent_fork',
  'interrupt_agent',
  'list_agents',
  'send_message',
  'wait_agent',
  'todo_write',
  'create_goal',
  'get_goal',
  'update_goal',
  'workflow',
  'web_search',
  'web_fetch',
])

const TOOL_CATEGORY: Readonly<Record<string, string>> = {
  read: 'files',
  write: 'files',
  edit: 'files',
  apply_patch: 'files',
  glob: 'files',
  grep: 'files',
  read_image: 'files',
  bash: 'terminal',
  pwsh: 'terminal',
  job_list: 'tasks',
  job_output: 'tasks',
  job_kill: 'tasks',
  team_task_create: 'tasks',
  team_task_list: 'tasks',
  team_task_get: 'tasks',
  team_task_update: 'tasks',
  todo_write: 'tasks',
  workflow: 'tasks',
  schedule_create: 'tasks',
  schedule_list: 'tasks',
  schedule_view: 'tasks',
  schedule_edit: 'tasks',
  subagent: 'agents',
  subagent_fork: 'agents',
  list_agents: 'agents',
  wait_agent: 'agents',
  send_message: 'agents',
  list_subagent_models: 'agents',
  interrupt_agent: 'agents',
  ask_user_question: 'agents',
  session_create: 'agents',
  session_list: 'agents',
  session_send: 'agents',
  channel_reply: 'agents',
  remote_create_session: 'agents',
  remote_create_worktree: 'agents',
  remote_download_file: 'agents',
  remote_get_operation: 'agents',
  remote_interrupt_session: 'agents',
  remote_list_host_web_services: 'agents',
  remote_list_hosts: 'agents',
  remote_list_presets: 'agents',
  remote_list_sessions: 'agents',
  remote_list_workspaces: 'agents',
  remote_read_session: 'agents',
  remote_select_preset: 'agents',
  remote_send_message: 'agents',
  remote_upload_file: 'agents',
  remote_wait_sessions: 'agents',
  get_goal: 'goals',
  create_goal: 'goals',
  update_goal: 'goals',
  exit_plan_mode: 'goals',
  working_directory: 'context',
  compress: 'context',
  decompress: 'context',
  search_context: 'context',
  acp_status: 'context',
  acp_cache: 'context',
  acp_read_original_image: 'context',
  absence_create: 'context',
  timer_create: 'context',
  context_list: 'context',
  context_cancel: 'context',
  event_rule_create: 'context',
  event_rule_test: 'context',
  session_tools_list: 'context',
  session_tools_update: 'context',
  document_render: 'office',
  document_convert: 'office',
  document_recalculate: 'office',
  present: 'office',
  skill: 'plugins',
  plugin_manager: 'plugins',
  plugin_market: 'plugins',
  cordis_inspect: 'plugins',
  cordis_inspect_list: 'plugins',
  cordis_inspect_query: 'plugins',
  list_mcp_resources: 'plugins',
  list_mcp_resource_templates: 'plugins',
  read_mcp_resource: 'plugins',
  web_search: 'web',
  web_fetch: 'web',
}

/**
 * Category of one tool id.
 * @param id - tool id.
 * @returns its functional category, or `other`.
 */
export function categoryOfTool(id: string): string {
  return TOOL_CATEGORY[id] ?? (id.startsWith('mcp__') ? 'plugins' : 'other')
}

/**
 * Group dynamic tools by function, preserving the configured order.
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
