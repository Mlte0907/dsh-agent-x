window.__ModuleLoader__.load({
  id: 'dsh-agent-x',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'dsh-agent-x'
    const STATE_URL = '/api/dsh-agent-x/state'
    const CONFIG_URL = '/api/dsh-agent-x/config'

    const zh = {
      nav: 'AgentX 编排',
      title: 'AgentX 编排控制面板',
      subtitle: '多模型 Orchestrator（强规划·弱执行）编排设置与预设健康状态。',
      howToSwitchTitle: '如何切换并确认当前处于 Orchestrator 模式？',
      howToSwitchBody: '在新建会话时，点击输入框旁的模式选择器并选择「AgentX Orchestrator（强规划·弱执行）」，或在「设置 → 模式」中将其设为新会话默认。会话发送第一条消息后模式会固定并显示在会话标签中。',
      statusTitle: '预设状态总览',
      defaultBadge: '当前默认',
      readyBadge: '已就绪',
      brokenBadge: '异常',
      modelsTitle: '双模型路由分配',
      inheritModel: '继承主会话模型（默认）',
      plannerLabel: '规划模型（Planner · 主会话默认）',
      syncPlanner: '保存时同步更新新会话默认主模型',
      executorLabel: '执行模型（Executor · delegate_executor）',
      researcherLabel: '调研模型（Researcher · delegate_researcher）',
      save: '保存配置',
      saving: '保存中…',
      refresh: '刷新',
      loading: '正在加载 AgentX 状态…',
      savedOk: '配置已保存！新会话将使用最新模型分配；如修改了执行/调研模型，重启 DSH 后完整生效。',
      savedFail: '保存失败：',
      loadFail: '无法连接 AgentX 状态接口：',
      noModels: '未检测到可用模型，请先在模型设置中配置 Provider。',
      dockPrefix: 'AgentX',
      dockPlan: '规划',
      dockExec: '执行',
      dockRes: '调研',
      dockInherit: '继承主模型',
      currentDefaultPreset: '当前新会话默认模式：',
    }

    const en = {
      nav: 'AgentX',
      title: 'AgentX Orchestrator',
      subtitle: 'Configure Plan-Execute multi-model routing and inspect preset health.',
      howToSwitchTitle: 'How to switch and confirm Orchestrator mode',
      howToSwitchBody: 'When starting a new session, open the mode selector beside the composer and pick "AgentX Orchestrator", or set it as default in Settings → Modes. Once the first turn starts, the mode locks and appears in the session tag.',
      statusTitle: 'Preset status',
      defaultBadge: 'Default',
      readyBadge: 'Ready',
      brokenBadge: 'Broken',
      modelsTitle: 'Model routing',
      inheritModel: 'Inherit main session model (default)',
      plannerLabel: 'Planner model (default main session)',
      syncPlanner: 'Also update default main model for new sessions',
      executorLabel: 'Executor model (delegate_executor)',
      researcherLabel: 'Researcher model (delegate_researcher)',
      save: 'Save',
      saving: 'Saving…',
      refresh: 'Refresh',
      loading: 'Loading AgentX status…',
      savedOk: 'Saved! New sessions will use these routes; restart DSH if executor/researcher changed.',
      savedFail: 'Save failed: ',
      loadFail: 'Failed to load state: ',
      noModels: 'No models available. Configure a provider in Model Settings first.',
      dockPrefix: 'AgentX',
      dockPlan: 'Plan',
      dockExec: 'Exec',
      dockRes: 'Res',
      dockInherit: 'inherit',
      currentDefaultPreset: 'Default preset for new sessions: ',
    }

    const STYLES = `
      .agx-root { display: flex; flex-direction: column; gap: 16px; max-width: 720px; color: inherit; }
      .agx-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
      .agx-title { font-size: 18px; font-weight: 600; margin: 0; }
      .agx-sub { font-size: 13px; opacity: 0.72; margin: 4px 0 0; }
      .agx-card {
        border: 1px solid var(--border-color, rgba(128,128,128,0.24));
        background: var(--bg-surface, rgba(128,128,128,0.06));
        border-radius: 10px;
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .agx-card-title { font-size: 13px; font-weight: 600; margin: 0; opacity: 0.92; }
      .agx-hint { font-size: 12.5px; line-height: 1.55; opacity: 0.82; margin: 0; }
      .agx-preset-list { display: flex; flex-direction: column; gap: 8px; }
      .agx-preset-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 8px 10px; border-radius: 8px;
        background: var(--bg-elevated, rgba(128,128,128,0.07));
        font-size: 12.5px;
      }
      .agx-badges { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
      .agx-badge {
        font-size: 11px; padding: 2px 7px; border-radius: 999px; font-weight: 500;
        background: rgba(56,189,248,0.16); color: #0284c7;
      }
      .agx-badge-ok { background: rgba(16,185,129,0.16); color: #059669; }
      .agx-badge-err { background: rgba(239,68,68,0.16); color: #dc2626; }
      .agx-field { display: flex; flex-direction: column; gap: 5px; }
      .agx-label { font-size: 12.5px; font-weight: 500; opacity: 0.9; }
      .agx-select {
        width: 100%; padding: 7px 10px; border-radius: 8px; font-size: 13px;
        border: 1px solid var(--border-color, rgba(128,128,128,0.32));
        background: var(--bg-input, var(--bg-surface, transparent));
        color: inherit;
      }
      .agx-check { display: flex; align-items: center; gap: 8px; font-size: 12.5px; opacity: 0.85; cursor: pointer; }
      .agx-actions { display: flex; align-items: center; gap: 10px; margin-top: 2px; }
      .agx-btn {
        padding: 6px 14px; border-radius: 8px; font-size: 13px; font-weight: 500;
        cursor: pointer; border: 1px solid var(--border-color, rgba(128,128,128,0.32));
        background: var(--bg-elevated, rgba(128,128,128,0.12)); color: inherit;
      }
      .agx-btn-primary {
        background: #2563eb; border-color: #2563eb; color: #ffffff;
      }
      .agx-btn:disabled { opacity: 0.55; cursor: not-allowed; }
      .agx-msg-ok { font-size: 12.5px; color: #059669; }
      .agx-msg-err { font-size: 12.5px; color: #dc2626; }
      .agx-dock {
        display: inline-flex; align-items: center; gap: 6px;
        font-size: 11px; line-height: 1.2; padding: 3px 9px; border-radius: 999px;
        border: 1px solid var(--border-color, rgba(128,128,128,0.22));
        background: var(--bg-surface, rgba(128,128,128,0.06));
        opacity: 0.82; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .agx-dot { width: 6px; height: 6px; border-radius: 999px; background: #38bdf8; flex-shrink: 0; }
    `

    function routeKey(r) {
      if (!r || !r.provider || !r.model) return ''
      return `${r.provider}\u0000${r.model}`
    }

    function parseRouteKey(k) {
      if (!k) return null
      const idx = k.indexOf('\u0000')
      if (idx === -1) return null
      return { provider: k.slice(0, idx), model: k.slice(idx + 1) }
    }

    function shortModel(r, fallback) {
      if (!r || !r.model) return fallback
      const parts = r.model.split('/')
      return parts[parts.length - 1]
    }

    function createStore() {
      let state = {
        loading: true,
        saving: false,
        error: null,
        notice: null,
        data: null,
      }
      const listeners = new Set()

      function emit() {
        for (const l of listeners) l()
      }

      async function load() {
        state = { ...state, loading: true, error: null }
        emit()
        try {
          const res = await fetch(STATE_URL, { cache: 'no-store' })
          const json = await res.json()
          if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`)
          state = { ...state, loading: false, data: json, error: null }
        } catch (err) {
          state = { ...state, loading: false, error: err?.message || String(err) }
        }
        emit()
      }

      async function save(payload) {
        state = { ...state, saving: true, error: null, notice: null }
        emit()
        try {
          const res = await fetch(CONFIG_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
          const json = await res.json()
          if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`)
          state = { ...state, saving: false, data: json, notice: 'saved', error: null }
        } catch (err) {
          state = { ...state, saving: false, error: err?.message || String(err) }
        }
        emit()
      }

      return {
        getSnapshot: () => state,
        subscribe: (l) => { listeners.add(l); return () => listeners.delete(l) },
        load,
        save,
        start() {
          load()
          return () => { listeners.clear() }
        },
      }
    }

    function AgentXGlyph(props) {
      const size = props.size || 16
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        },
        [
          h('circle', { key: 'top', cx: 12, cy: 6, r: 2.5 }),
          h('circle', { key: 'bl', cx: 6, cy: 18, r: 2.5 }),
          h('circle', { key: 'br', cx: 18, cy: 18, r: 2.5 }),
          h('path', { key: 'l1', d: 'M10.7 8.1 7.3 15.9' }),
          h('path', { key: 'l2', d: 'M13.3 8.1 16.7 15.9' }),
          h('path', { key: 'l3', d: 'M8.5 18h7' }),
        ],
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }))
        const t = ctx.locale.bind(NS)
        const store = createStore()
        ctx.effect(() => store.start())

        function useStore() {
          return React.useSyncExternalStore(
            store.subscribe,
            store.getSnapshot,
            store.getSnapshot,
          )
        }

        function SettingsPanel() {
          const snap = useStore()
          const data = snap.data

          const [plannerKey, setPlannerKey] = React.useState('')
          const [executorKey, setExecutorKey] = React.useState('')
          const [researcherKey, setResearcherKey] = React.useState('')
          const [syncPlanner, setSyncPlanner] = React.useState(true)

          React.useEffect(() => {
            if (!data) return
            setPlannerKey(routeKey(data.planner))
            setExecutorKey(routeKey(data.executor))
            setResearcherKey(routeKey(data.researcher))
          }, [data])

          const models = data?.models || []
          const optionList = (currentKey, allowInherit) => {
            const items = models.map(m => ({
              key: routeKey(m),
              label: `${m.provider} / ${m.name && m.name !== m.model ? `${m.name} (${m.model})` : m.model}`,
            }))
            if (currentKey && !items.some(i => i.key === currentKey)) {
              const p = parseRouteKey(currentKey)
              if (p) items.unshift({ key: currentKey, label: `${p.provider} / ${p.model}` })
            }
            if (allowInherit) {
              items.unshift({ key: '', label: t('inheritModel') })
            }
            return items
          }

          const onSave = () => {
            store.save({
              planner: parseRouteKey(plannerKey),
              executor: parseRouteKey(executorKey),
              researcher: parseRouteKey(researcherKey),
              syncDefaultPlanner: syncPlanner,
            })
          }

          return h('div', { className: 'agx-root' }, [
            h('style', { key: 'css' }, STYLES),
            h('div', { key: 'hdr', className: 'agx-header' }, [
              h('div', { key: 'txt' }, [
                h('h2', { key: 't', className: 'agx-title' }, t('title')),
                h('p', { key: 's', className: 'agx-sub' }, t('subtitle')),
              ]),
              h(
                'button',
                {
                  key: 'ref',
                  className: 'agx-btn',
                  disabled: snap.loading || snap.saving,
                  onClick: () => store.load(),
                },
                t('refresh'),
              ),
            ]),

            h('div', { key: 'howto', className: 'agx-card' }, [
              h('h3', { key: 'ht', className: 'agx-card-title' }, t('howToSwitchTitle')),
              h('p', { key: 'hb', className: 'agx-hint' }, t('howToSwitchBody')),
              data?.defaultPreset
                ? h('p', { key: 'dp', className: 'agx-hint' }, `${t('currentDefaultPreset')}${data.defaultPreset}`)
                : null,
            ]),

            snap.loading && !data
              ? h('p', { key: 'ld', className: 'agx-hint' }, t('loading'))
              : null,

            data
              ? h('div', { key: 'presets', className: 'agx-card' }, [
                  h('h3', { key: 'pt', className: 'agx-card-title' }, t('statusTitle')),
                  h(
                    'div',
                    { key: 'pl', className: 'agx-preset-list' },
                    (data.presets || []).map(p =>
                      h('div', { key: p.id, className: 'agx-preset-row' }, [
                        h('span', { key: 'n' }, `${p.name} (${p.id})`),
                        h('span', { key: 'b', className: 'agx-badges' }, [
                          p.isDefault ? h('span', { key: 'd', className: 'agx-badge' }, t('defaultBadge')) : null,
                          p.broken
                            ? h('span', { key: 'e', className: 'agx-badge agx-badge-err', title: p.broken }, t('brokenBadge'))
                            : h('span', { key: 'o', className: 'agx-badge agx-badge-ok' }, t('readyBadge')),
                        ]),
                      ]),
                    ),
                  ),
                ])
              : null,

            data
              ? h('div', { key: 'models', className: 'agx-card' }, [
                  h('h3', { key: 'mt', className: 'agx-card-title' }, t('modelsTitle')),
                  models.length === 0
                    ? h('p', { key: 'nm', className: 'agx-hint' }, t('noModels'))
                    : null,
                  h('div', { key: 'f1', className: 'agx-field' }, [
                    h('label', { key: 'l', className: 'agx-label' }, t('plannerLabel')),
                    h(
                      'select',
                      {
                        key: 's',
                        className: 'agx-select',
                        value: plannerKey,
                        onChange: e => setPlannerKey(e.target.value),
                      },
                      optionList(plannerKey, false).map(opt =>
                        h('option', { key: opt.key, value: opt.key }, opt.label),
                      ),
                    ),
                  ]),
                  h('label', { key: 'chk', className: 'agx-check' }, [
                    h('input', {
                      key: 'i',
                      type: 'checkbox',
                      checked: syncPlanner,
                      onChange: e => setSyncPlanner(e.target.checked),
                    }),
                    h('span', { key: 's' }, t('syncPlanner')),
                  ]),
                  h('div', { key: 'f2', className: 'agx-field' }, [
                    h('label', { key: 'l', className: 'agx-label' }, t('executorLabel')),
                    h(
                      'select',
                      {
                        key: 's',
                        className: 'agx-select',
                        value: executorKey,
                        onChange: e => setExecutorKey(e.target.value),
                      },
                      optionList(executorKey, true).map(opt =>
                        h('option', { key: opt.key || '__inherit__', value: opt.key }, opt.label),
                      ),
                    ),
                  ]),
                  h('div', { key: 'f3', className: 'agx-field' }, [
                    h('label', { key: 'l', className: 'agx-label' }, t('researcherLabel')),
                    h(
                      'select',
                      {
                        key: 's',
                        className: 'agx-select',
                        value: researcherKey,
                        onChange: e => setResearcherKey(e.target.value),
                      },
                      optionList(researcherKey, true).map(opt =>
                        h('option', { key: opt.key || '__inherit__', value: opt.key }, opt.label),
                      ),
                    ),
                  ]),
                  h('div', { key: 'act', className: 'agx-actions' }, [
                    h(
                      'button',
                      {
                        key: 'sv',
                        className: 'agx-btn agx-btn-primary',
                        disabled: snap.saving,
                        onClick: onSave,
                      },
                      snap.saving ? t('saving') : t('save'),
                    ),
                    snap.notice === 'saved'
                      ? h('span', { key: 'ok', className: 'agx-msg-ok' }, t('savedOk'))
                      : null,
                  ]),
                ])
              : null,

            snap.error
              ? h('p', { key: 'err', className: 'agx-msg-err' }, `${data ? t('savedFail') : t('loadFail')}${snap.error}`)
              : null,
          ])
        }

        function ComposerBadge() {
          const snap = useStore()
          const d = snap.data
          if (!d) return null
          return h('div', { className: 'agx-dock', title: t('title') }, [
            h('style', { key: 'css' }, STYLES),
            h('span', { key: 'dot', className: 'agx-dot' }),
            h(
              'span',
              { key: 'txt' },
              `${t('dockPrefix')} · ${t('dockPlan')}: ${shortModel(d.planner, '-')} → ${t('dockExec')}: ${shortModel(d.executor, t('dockInherit'))} · ${t('dockRes')}: ${shortModel(d.researcher, t('dockInherit'))}`,
            ),
          ])
        }

        ctx.slots.inject('settings.section', () =>
          ctx.slots.register(
            {
              name: 'settings.section',
              id: NS,
              order: 115,
              label: () => t('nav'),
            },
            SettingsPanel,
          ),
        )

        ctx.slots.inject('settings.section.icon', () =>
          ctx.slots.register(
            { name: 'settings.section.icon', id: NS },
            (owner = {}) => h(AgentXGlyph, { size: owner.size || 16 }),
          ),
        )

        ctx.slots.inject('conversation.composer.dock', () =>
          ctx.slots.register(
            {
              name: 'conversation.composer.dock',
              id: `${NS}.dock`,
              order: 90,
            },
            ComposerBadge,
          ),
        )
      },
    }
  },
})
