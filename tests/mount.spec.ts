/**
 * The special tool suites are mounted into an Agent's scope, never the root.
 * Every orchestrated session sees the stable declarations; only the enabled
 * subset executes, and every disabled name fails as UNKNOWN_TOOL.
 */
import { describe, expect, it, onTestFinished } from 'vitest'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { ToolCallId } from '@deepseek-ai/dsh-llm'
import { scopeOf } from '@deepseek-ai/dsh-scope'
import { renderContextSnapshot } from '@deepseek-ai/dsh-system-prompt'
import { MANAGED_TOOL_IDS } from '../src/tool-mounts.ts'
import { SessionId } from '@deepseek-ai/dsh-session'
import { ToolStep } from '@deepseek-ai/dsh-tools/pipeline'
import {
  mountAgentLoopTestDependencies, mountAgentLoopTestHarness,
} from '@deepseek-ai/dsh-agent-loop-testkit'
import * as relentlessSword from '../src/index.ts'



describe('per-session tool mounts', () => {
  it('keeps all special declarations stable and gates execution', async () => {
    expect([...MANAGED_TOOL_IDS]).toEqual(expect.arrayContaining(['bash', 'pwsh', 'read', 'glob']))
    const stateDir = await mkdtemp(join(tmpdir(), 'relentless-sword-mount-'))
    const ctx = new Context()
    await mountAgentLoopTestDependencies(ctx, {
      workingDirectory: true,
      systemPrompt: { personaPrefix: '', personaSuffix: '' },
    })
    // Registration only needs the services to exist; their operations are
    // covered by the packages' own tests.
    ctx.provide('pluginMarket', { listIndexes: () => [] })
    ctx.provide('pluginManager', { listVersionExemptions: () => ({ exemptions: [] }) })
    ctx.provide('sandboxPolicy', { resolve: () => ({ mode: 'read-only', approval: 'never' }) })
    const harness = await mountAgentLoopTestHarness(ctx)
    const fiber = await ctx.plugin(relentlessSword, { stateDir })
    const first = await harness.create(SessionId('mount-one'), { provider: 'mock', model: 'mock' })
    const second = await harness.create(SessionId('mount-two'), { provider: 'mock', model: 'mock' })
    onTestFinished(async () => {
      await ctx.fiber.dispose()
      await rm(stateDir, { recursive: true, force: true })
    })

    await ctx.relentlessSword.setMode('mount-one', true)
    await ctx.relentlessSword.setMode('mount-two', true)
    // A session that has never enabled a special tool still exposes the stable
    // declaration, but a hard call fails closed rather than falling through.
    const signal = new AbortController().signal
    const stepFor = (agent: typeof first) => ToolStep.capture(ctx.tools, agent)
    const faceFor = async (agent: typeof first): Promise<string> =>
      renderContextSnapshot(await ctx.systemPrompt.assemble({ scope: scopeOf(agent.ctx)! }))
    const beforeEnable = await stepFor(first)
    const beforeSecond = await stepFor(second)
    expect(beforeEnable.declarations.some(definition => definition.name === 'read')).toBe(true)
    expect(beforeSecond.declarations.some(definition => definition.name === 'read')).toBe(true)
    expect(await faceFor(first)).toContain('读取文件（read）')
    const beforeResult = await ctx.tools.execute({
      agent: first,
      signal,
      toolStep: beforeEnable,
      calls: [{ type: 'tool-call', id: ToolCallId('never-read'), name: 'read', arguments: JSON.stringify({ path: 'README.md' }) }],
    })
    expect(beforeResult.results[0]?.result.error?.info?.code).toBe('UNKNOWN_TOOL')

    await ctx.relentlessSword.setTool('mount-one', 'read', true)

    // The Remote write awaits the optional mount, so the schema is already
    // live when the caller can start its next model step.
    const firstEnabled = await stepFor(first)
    const secondAfterFirst = await stepFor(second)
    expect(firstEnabled.declarations.some(definition => definition.name === 'read')).toBe(true)
    expect(secondAfterFirst.declarations.some(definition => definition.name === 'read')).toBe(true)
    expect(await faceFor(first)).toContain('读取文件（read）')

    await ctx.relentlessSword.setTool('mount-one', 'plugin_market', true)
    await ctx.relentlessSword.setTool('mount-one', 'plugin_manager', true)
    const firstAllEnabled = await stepFor(first)
    const secondBeforeAny = await stepFor(second)
    expect(firstAllEnabled.declarations.some(definition => definition.name === 'plugin_market')).toBe(true)
    expect(firstAllEnabled.declarations.some(definition => definition.name === 'plugin_manager')).toBe(true)
    expect(secondBeforeAny.declarations.some(definition => definition.name === 'plugin_market')).toBe(true)
    expect(secondBeforeAny.declarations.some(definition => definition.name === 'plugin_manager')).toBe(true)

    // A mounted suite must remain stable after its own tools/change burst.
    await new Promise(resolve => setTimeout(resolve, 250))
    expect(ctx.tools.getAll(first).some(definition => definition.name === 'read')).toBe(true)

    const staleToolSet = await stepFor(first)
    expect(staleToolSet.declarations.some(definition => definition.name === 'read')).toBe(true)

    await ctx.relentlessSword.setTool('mount-one', 'read', false)
    // The suite stays mounted, while the next model-visible face excludes it.
    expect(await faceFor(first)).toContain('未启用/不可用')
    expect(await faceFor(first)).toContain('读取文件（read）')
    const toolStep = await stepFor(first)
    // The declaration stays stable for cache consistency; the live guard makes
    // both the stale and current sets fail closed.
    expect(toolStep.declarations.some(definition => definition.name === 'read')).toBe(true)
    for (const admitted of [staleToolSet, toolStep]) {
      const result = await ctx.tools.execute({
        agent: first,
        signal,
        toolStep: admitted,
        calls: [{ type: 'tool-call', id: ToolCallId('disabled-read'), name: 'read', arguments: JSON.stringify({ path: 'README.md' }) }],
      })
      expect(result.results[0]?.result.error?.info?.code).toBe('UNKNOWN_TOOL')
    }
    expect((await stepFor(second)).declarations.some(definition => definition.name === 'read')).toBe(true)
    await fiber.dispose()
  }, 20_000)
})
