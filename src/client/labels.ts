/**
 * Label resolution for Host-owned tool ids. A known id renders its localized
 * name; an id this build does not know renders verbatim, because it is Host
 * data the panel must not hide.
 *
 * @module @trisetide/relentless-sword/client/labels
 */

import type { Translate } from '@deepseek-ai/dsh-client-ui-slots'
import type { StepGate } from '../types.ts'
import {
  STEP_LABEL_KEYS, TOOL_LABEL_KEYS, type ControlPanelLocaleKey,
} from './locales.ts'

/** The panel's translate seat, narrowed to its own dictionary. */
export type ControlPanelTranslate = Translate<ControlPanelLocaleKey>

/** Semantic Chinese names for tools the static dictionary does not cover. */
const TOOL_NAME_OVERRIDES: Readonly<Record<string, string>> = {
  working_directory: '工作目录',
  team_task_create: '创建团队任务',
  team_task_list: '团队任务列表',
  team_task_get: '读取团队任务',
  team_task_update: '更新团队任务',
  compress: '压缩上下文',
  decompress: '展开上下文',
  search_context: '搜索上下文',
  acp_status: 'ACP 状态',
  acp_cache: 'ACP 缓存',
  acp_read_original_image: '读取原始图片',
  job_output: '读取后台任务输出',
  job_list: '后台任务列表',
  job_kill: '终止后台任务',
  pwsh: 'PowerShell',
  plugin_manager: '插件管理器',
  plugin_market: '插件市场',
  cordis_inspect_list: '列出 Cordis 检查项',
  cordis_inspect_query: '查询 Cordis 检查项',
  cordis_inspect: '检查 Cordis 运行时',
  apply_patch: '应用补丁',
  read_image: '读取图片',
  get_goal: '获取目标',
  create_goal: '创建目标',
  update_goal: '更新目标',
  ask_user_question: '向用户提问',
  todo_write: '更新待办',
  workflow: '运行工作流',
  exit_plan_mode: '退出计划模式',
  list_agents: '列出代理成员',
  wait_agent: '等待代理成员',
  send_message: '发送代理消息',
  interrupt_agent: '中断代理',
  list_subagent_models: '列出子代理模型',
  subagent: '创建子代理',
  subagent_fork: '派生分支子代理',
  document_render: '渲染文档',
  document_convert: '转换文档',
  document_recalculate: '重算文档表格',
  present: '展示文件',
  preset_create: '创建预设',
  preset_list: '列出预设',
  session_tools_list: '查看会话工具',
  session_tools_update: '修改会话工具',
  session_create: '创建会话',
  session_list: '列出会话群组成员',
  session_send: '发送会话消息',
  channel_reply: '回复 IM 消息',
  absence_create: '创建安静提醒',
  timer_create: '创建定时器',
  context_list: '查看定义列表',
  context_cancel: '取消定义',
  event_rule_create: '创建事件规则',
  event_rule_test: '测试事件规则',
  schedule_create: '创建计划任务',
  schedule_list: '列出计划任务',
  schedule_view: '查看计划任务',
  schedule_edit: '编辑计划任务',
  list_mcp_resources: '列出 MCP 资源',
  list_mcp_resource_templates: '列出 MCP 资源模板',
  read_mcp_resource: '读取 MCP 资源',
  remote_create_session: '创建远程会话',
  remote_create_worktree: '创建远程工作树',
  remote_download_file: '下载远程文件',
  remote_get_operation: '获取远程操作',
  remote_interrupt_session: '中断远程会话',
  remote_list_host_web_services: '列出远程主机 Web 服务',
  remote_list_hosts: '列出远程主机',
  remote_list_presets: '列出远程预设',
  remote_list_sessions: '列出远程会话',
  remote_list_workspaces: '列出远程工作区',
  remote_read_session: '读取远程会话',
  remote_select_preset: '选择远程预设',
  remote_send_message: '发送远程消息',
  remote_upload_file: '上传远程文件',
  remote_wait_sessions: '等待远程会话',
  mcp__ayla__ayla_exec: 'Ayla 操作',
  mcp__ayla__ayla_read: '读取 Ayla 页面',
}

/**
 * Localized name of one tool.
 * @param t - panel copy.
 * @param id - tool id from the Host.
 * @param translate - false shows the raw id instead of a semantic name.
 * @param nameZh - provider-supplied Chinese display name, preferred when present.
 * @returns the provider name, localized label, semantic override, or id.
 */
export function toolLabel(t: ControlPanelTranslate, id: string, translate = true, nameZh?: string): string {
  if (!translate) return id
  if (nameZh !== undefined && nameZh.trim() !== '') return nameZh
  const key = TOOL_LABEL_KEYS[id]
  if (key !== undefined) return t(key)
  return TOOL_NAME_OVERRIDES[id] ?? id
}

/**
 * Localized current-step verdict.
 * @param t - panel copy.
 * @param gate - the tool's verdict; absent reads as active.
 * @returns the localized verdict.
 */
export function stepText(t: ControlPanelTranslate, gate: StepGate | undefined): string {
  const key = STEP_LABEL_KEYS[gate ?? 'active']
  return key === undefined ? gate ?? 'active' : t(key)
}
