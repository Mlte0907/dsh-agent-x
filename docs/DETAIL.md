# AgentX 编排预设套件（`dsh-agent-x`）

为 DeepSeek Harness (DSH) 注入一套多模型 **Plan-Execute（强规划·弱执行）** 与 **蜂群协同** Agent Preset，不改动任何上游源码，也不强行劫持你原有的默认预设。

## 包含的三个预设

- **`agentx-orchestrator`（AgentX Orchestrator · 强规划·弱执行）**
  主协调预设，推荐搭配强推理模型使用。内置强化版 Plan Mode（强制要求 `Re-plan if` 停手条件）、专用 `delegate_executor`（派发给 `agentx-worker`）、`delegate_researcher`（派发给 `agentx-research`）及通用 `subagent`（支持动态选模型），同时屏蔽 `timeline_*`、`terminal_*`、`cua_run_code` 等低频/重型工具。
- **`agentx-worker`（AgentX Worker · 极简执行器）**
  精简执行预设，仅保留 `bash`/`pwsh`、`fs`、`fs-search`、`jobs` 与只读记忆检索，并将 `tool-result-pruner` 收紧至 `6144` 字符，适合快模型或小上下文模型高速执行明确计划并跑验证。
- **`agentx-research`（AgentX Research · 只读侦察兵）**
  物理级只读调研预设，关闭 `write`/`edit`/`applyPatch`、不挂载 `bash`，并通过执行层守卫彻底拦截 `cua_run_code`，仅开放读取、代码搜索、网页抓取与只读记忆检索。

## 设置控制面板与状态指示

- **设置 → AgentX 编排**：查看三个预设的健康状态与当前默认模式，通过下拉菜单可视化分配 **规划模型（Planner）**、**执行模型（Executor）** 与 **调研模型（Researcher）**，留空则自动继承主会话模型。
- **输入框状态胶囊**：在对话输入框下方紧凑显示当前 `AgentX · 规划 → 执行 · 调研` 路由摘要。

## 保留全局 CUA + 物理级拦截

`tool-filter.js` 同时注册 `ctx.tools.restrict({ deny })`（隐藏继承工具）与 `ctx.tools.guard(...)`（单调执行守卫），在保留全局 CUA 给 `standard` / `ptc` 等预设的同时，彻底拦截子 Scope 后续注入的 `cua_run_code`。

## 蜂群协作（Agent Team）

在 `AgentX Orchestrator` 会话中打开模型菜单里的**「使用智能体团队」**开关，即可直接配合 Host 内置的 `team_task_*` 共享任务板并行调度多个 `delegate_executor`。

## 卸载与回滚

在 DSH 插件管理页移除 `dsh-agent-x`，或从当前 profile 的 `package.json` 的 `dependencies` 与 `dsh.profile.bundles` 中移除对应条目后重启 DSH。
