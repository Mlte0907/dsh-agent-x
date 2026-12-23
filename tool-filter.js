/**
 * Preset-scoped tool filter plugin for AgentX (dsh-agent-x).
 * Calls ctx.tools.restrict({ deny }) to hide inherited Host tools from the
 * model-visible schema, and ctx.tools.guard(...) to monotonically block
 * execution of denied tools in the active preset scope.
 */

export const name = 'agentx-tool-filter'
export const inject = ['tools']

export function apply(ctx, config) {
  const raw = Array.isArray(config?.deny) ? config.deny : []
  const deny = [...new Set(
    raw
      .filter(item => typeof item === 'string' && item.trim() !== '')
      .map(item => item.trim())
      // tools.restrict forbids naming the reserved PTC program entry "run_code".
      .filter(item => item !== 'run_code'),
  )]

  if (deny.length === 0) return

  // 1. Remove inherited Host tools from the model-visible tool schema.
  ctx.tools.restrict({ deny })

  // 2. Monotonic execution guard in the preset scope: ensures denied tools
  //    cannot be executed even if injected directly into child agent scopes.
  const denySet = new Set(deny)
  const reasonPrefix = typeof config?.guardReason === 'string' && config.guardReason.trim() !== ''
    ? config.guardReason.trim()
    : 'This tool is disabled by the active AgentX preset.'

  ctx.tools.guard((execution) => {
    if (!denySet.has(execution.name)) return undefined
    return {
      reason: `${reasonPrefix} Blocked tool: "${execution.name}".`,
    }
  })
}
