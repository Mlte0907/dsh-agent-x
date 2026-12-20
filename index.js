/**
 * Host API plugin for AgentX (dsh-agent-x).
 * Serves GET /api/dsh-agent-x/state and POST /api/dsh-agent-x/config so the
 * Settings panel can inspect preset health and visually configure
 * Planner / Executor / Researcher models.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PACKAGE_DIR = path.dirname(fileURLToPath(import.meta.url))
const ORCHESTRATOR_PATCH_PATH = path.join(PACKAGE_DIR, 'presets', 'agentx-orchestrator.patch.yml')

export const STATE_PATH = '/api/dsh-agent-x/state'
export const CONFIG_PATH = '/api/dsh-agent-x/config'

const AGENTX_PRESET_IDS = [
  'agentx-orchestrator',
  'agentx-worker',
  'agentx-research',
]
const MAX_BODY_BYTES = 64 * 1024

export const name = 'dsh-agent-x'
export const inject = ['webServer']

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  })
  res.end(body)
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Request body exceeds 64KB limit'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8').trim()
        resolve(text ? JSON.parse(text) : {})
      } catch (err) {
        reject(new Error(`Invalid JSON body: ${err.message}`))
      }
    })
    req.on('error', reject)
  })
}

function atomicWrite(filePath, content) {
  const tmpPath = `${filePath}.tmp-${process.pid}-${Date.now()}`
  fs.writeFileSync(tmpPath, content, 'utf8')
  fs.renameSync(tmpPath, filePath)
}

function isValidRoute(route) {
  return (
    route
    && typeof route === 'object'
    && typeof route.provider === 'string'
    && route.provider.trim() !== ''
    && typeof route.model === 'string'
    && route.model.trim() !== ''
  )
}

function findRowSpan(lines, rowId) {
  const headerRe = new RegExp(`^(\\s*)- id:\\s*${rowId}\\s*$`)
  const start = lines.findIndex(line => headerRe.test(line))
  if (start === -1) return null
  const baseIndent = headerRe.exec(lines[start])[1].length
  let end = lines.length
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i]
    if (line.trim() === '') continue
    const indent = /^\s*/.exec(line)[0].length
    if (indent <= baseIndent) {
      end = i
      break
    }
  }
  return { start, end }
}

function readRouteFromSection(yamlText, rowId) {
  const lines = yamlText.split('\n')
  const span = findRowSpan(lines, rowId)
  if (!span) return null
  const slice = lines.slice(span.start, span.end)
  const aoIdx = slice.findIndex(l => /^\s+agentOptions:\s*$/.test(l))
  if (aoIdx === -1) return null
  const aoIndent = /^\s*/.exec(slice[aoIdx])[0].length
  let provider = null
  let model = null
  for (let i = aoIdx + 1; i < slice.length; i++) {
    const line = slice[i]
    if (line.trim() === '') continue
    const indent = /^\s*/.exec(line)[0].length
    if (indent <= aoIndent) break
    const pm = /^\s+provider:\s*(.+)$/.exec(line)
    if (pm) provider = pm[1].trim().replace(/^['"]|['"]$/g, '')
    const mm = /^\s+model:\s*(.+)$/.exec(line)
    if (mm) model = mm[1].trim().replace(/^['"]|['"]$/g, '')
  }
  return provider && model ? { provider, model } : null
}

function readCurrentPresetModels() {
  try {
    const text = fs.readFileSync(ORCHESTRATOR_PATCH_PATH, 'utf8')
    return {
      executor: readRouteFromSection(text, 'tool-delegate-executor'),
      researcher: readRouteFromSection(text, 'tool-delegate-researcher'),
    }
  } catch {
    return { executor: null, researcher: null }
  }
}

function setRouteInSection(yamlText, rowId, route) {
  const lines = yamlText.split('\n')
  const span = findRowSpan(lines, rowId)
  if (!span) {
    throw new Error(`Could not locate row "${rowId}" in agentx-orchestrator.patch.yml`)
  }
  const slice = lines.slice(span.start, span.end)
  const aoIdx = slice.findIndex(l => /^\s+agentOptions:\s*$/.test(l))

  if (aoIdx !== -1) {
    const aoIndent = /^\s*/.exec(slice[aoIdx])[0].length
    let aoEnd = slice.length
    for (let i = aoIdx + 1; i < slice.length; i++) {
      const line = slice[i]
      if (line.trim() === '') continue
      const indent = /^\s*/.exec(line)[0].length
      if (indent <= aoIndent) {
        aoEnd = i
        break
      }
    }
    if (route === null) {
      slice.splice(aoIdx, aoEnd - aoIdx)
    } else {
      const pad = ' '.repeat(aoIndent)
      slice.splice(
        aoIdx,
        aoEnd - aoIdx,
        `${pad}agentOptions:`,
        `${pad}  provider: ${route.provider}`,
        `${pad}  model: ${route.model}`,
      )
    }
  } else if (route !== null) {
    const presetIdx = slice.findIndex(l => /^\s+agentPreset:\s*/.test(l))
    if (presetIdx === -1) {
      throw new Error(`Could not locate agentPreset in "${rowId}"`)
    }
    const pad = /^\s*/.exec(slice[presetIdx])[0]
    slice.splice(
      presetIdx + 1,
      0,
      `${pad}agentOptions:`,
      `${pad}  provider: ${route.provider}`,
      `${pad}  model: ${route.model}`,
    )
  }

  lines.splice(span.start, span.end - span.start, ...slice)
  return lines.join('\n')
}

function updateOrchestratorYaml({ hasExecutor, executor, hasResearcher, researcher }) {
  if (!hasExecutor && !hasResearcher) return
  let orchText = fs.readFileSync(ORCHESTRATOR_PATCH_PATH, 'utf8')
  if (hasExecutor) {
    orchText = setRouteInSection(orchText, 'tool-delegate-executor', executor)
  }
  if (hasResearcher) {
    orchText = setRouteInSection(orchText, 'tool-delegate-researcher', researcher)
  }
  atomicWrite(ORCHESTRATOR_PATCH_PATH, orchText)
}

async function collectAvailableModels(ctx) {
  const llm = ctx.get('llm')
  if (!llm || typeof llm.listProviders !== 'function') return []

  const seen = new Set()
  const out = []
  let providers = []
  try {
    providers = llm.listProviders() || []
  } catch {
    return []
  }

  for (const p of providers) {
    const providerId = typeof p === 'string' ? p : p?.id
    if (!providerId) continue
    try {
      const list = await llm.listModels(providerId)
      for (const m of list || []) {
        const modelId = m?.id || m?.model
        if (!modelId) continue
        const key = `${providerId}\0${modelId}`
        if (seen.has(key)) continue
        seen.add(key)
        out.push({
          provider: providerId,
          model: modelId,
          name: m?.name || modelId,
        })
      }
    } catch {
      // Skip providers whose model listing fails independently.
    }
  }

  out.sort((a, b) => a.provider.localeCompare(b.provider) || a.model.localeCompare(b.model))
  return out
}

async function collectState(ctx) {
  const models = await collectAvailableModels(ctx)
  const agentDefaultModel = ctx.get('agentDefaultModel')
  let planner = null
  try {
    const sel = agentDefaultModel?.currentSelection?.()
    if (sel?.provider && sel?.model) {
      planner = { provider: sel.provider, model: sel.model }
    }
  } catch {
    planner = null
  }

  const { executor, researcher } = readCurrentPresetModels()

  const agentPresets = ctx.get('agentPresets')
  let defaultPreset = null
  let presets = []
  try {
    defaultPreset = agentPresets?.defaultId ?? null
    const listed = typeof agentPresets?.list === 'function' ? await agentPresets.list() : []
    presets = AGENTX_PRESET_IDS.map((id) => {
      const row = (listed || []).find(item => item.id === id)
      return row
        ? {
            id: row.id,
            name: row.name || row.id,
            broken: row.broken || null,
            isDefault: row.id === defaultPreset,
          }
        : {
            id,
            name: id,
            broken: '未在当前注册表中找到',
            isDefault: false,
          }
    })
  } catch {
    presets = []
  }

  return {
    models,
    planner,
    executor,
    researcher,
    defaultPreset,
    presets,
    canSaveDefaultModel: typeof agentDefaultModel?.saveSelection === 'function',
  }
}

export function apply(ctx) {
  const disposers = []

  const handleState = async (req, res) => {
    if (req.method !== 'GET') {
      return sendJson(res, 405, { ok: false, error: 'method-not-allowed' }, { Allow: 'GET' })
    }
    try {
      const state = await collectState(ctx)
      sendJson(res, 200, { ok: true, ...state })
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err?.message || String(err) })
    }
  }

  const handleConfig = async (req, res) => {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { ok: false, error: 'method-not-allowed' }, { Allow: 'POST' })
    }
    try {
      const body = await readJsonBody(req)
      const hasExecutor = Object.hasOwn(body, 'executor')
      const hasResearcher = Object.hasOwn(body, 'researcher')
      const executor = body.executor
        ? { provider: body.executor.provider?.trim(), model: body.executor.model?.trim() }
        : null
      const researcher = body.researcher
        ? { provider: body.researcher.provider?.trim(), model: body.researcher.model?.trim() }
        : null
      const planner = body.planner
        ? { provider: body.planner.provider?.trim(), model: body.planner.model?.trim() }
        : null
      const syncDefaultPlanner = Boolean(body.syncDefaultPlanner)

      if (hasExecutor && executor !== null && !isValidRoute(executor)) {
        return sendJson(res, 400, { ok: false, error: 'Invalid executor model route' })
      }
      if (hasResearcher && researcher !== null && !isValidRoute(researcher)) {
        return sendJson(res, 400, { ok: false, error: 'Invalid researcher model route' })
      }
      if (syncDefaultPlanner && planner && !isValidRoute(planner)) {
        return sendJson(res, 400, { ok: false, error: 'Invalid planner model route' })
      }

      if (hasExecutor || hasResearcher) {
        updateOrchestratorYaml({ hasExecutor, executor, hasResearcher, researcher })
      }

      let plannerSaved = false
      if (syncDefaultPlanner && planner) {
        const agentDefaultModel = ctx.get('agentDefaultModel')
        if (typeof agentDefaultModel?.saveSelection === 'function') {
          await agentDefaultModel.saveSelection({ provider: planner.provider, model: planner.model })
          plannerSaved = true
        }
      }

      const state = await collectState(ctx)
      sendJson(res, 200, {
        ok: true,
        plannerSaved,
        requiresReload: hasExecutor || hasResearcher,
        ...state,
      })
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err?.message || String(err) })
    }
  }

  for (const [routePath, handler] of [
    [STATE_PATH, handleState],
    [CONFIG_PATH, handleConfig],
  ]) {
    try {
      const dispose = ctx.webServer.register({ kind: 'exact', path: routePath, handler })
      if (typeof dispose === 'function') disposers.push(dispose)
    } catch (err) {
      ctx.logger?.warn?.(`[dsh-agent-x] route ${routePath} failed: ${err?.message || String(err)}`)
    }
  }

  ctx.effect(() => () => {
    for (const dispose of disposers.splice(0)) {
      try { dispose() } catch {}
    }
  }, 'dsh-agent-x.routes')
}
