# AgentX (`dsh-agent-x`)

为 DeepSeek Harness (DSH) 打造的多模型 **Orchestrator（强规划·弱执行）** 与 **蜂群协同** 插件，内置可视化控制面板、输入框状态胶囊及物理级 `cua_run_code` 隔离守卫。

- 不修改任何 DSH 上游源码
- 不强行覆盖用户原有的默认 Preset（按需切换）
- 不硬编码任何私有 Provider 或模型，开箱适配所有 DSH 用户
- 保留全局 CUA 给 `standard` / `ptc` 等其他预设，同时在 AgentX 三个预设中物理拦截 `cua_run_code`

## 安装

### 从 GitHub 安装
```sh
git clone https://github.com/Mlte0907/dsh-agent-x.git
```
然后在 DSH **「插件 → 添加插件」** 中选择本地目录 `dsh-agent-x`，或通过 `npm` 安装（发布后）：
```sh
npm install dsh-agent-x
```

### 镜像仓库（GitLab）
- https://gitlab.com/Mlte0907/dsh-agent-x

## 包含的三个预设

| Preset ID | 名称 | 定位 | 关键能力与裁剪 |
| :--- | :--- | :--- | :--- |
| `agentx-orchestrator` | AgentX Orchestrator（强规划·弱执行） | 可选主模式，配合强模型使用 | 强化版 Plan Mode（含 `Re-plan if` 条件）、`delegate_executor` / `delegate_researcher` 双模型委派、通用 `subagent`、`subagent_fork`；屏蔽冗余 Host 工具与 `cua_run_code`。 |
| `agentx-worker` | AgentX Worker（极简执行器） | 给快模型 / 小上下文模型高速执行 | 仅保留 `bash`/`pwsh`、`fs`、`fs-search`、`jobs` 与只读记忆检索，收紧 `tool-result-pruner` 至 `6144` 字符。 |
| `agentx-research` | AgentX Research（只读侦察兵） | 物理级只读并行调研 | 关闭 `write` / `edit` / `applyPatch`，不挂载 `bash`，执行层物理拦截 `cua_run_code`。 |

## 控制面板与使用方法

1. 打开 DSH **「设置 → AgentX 编排」**，查看预设健康状态，下拉选择 **规划模型（Planner）**、**执行模型（Executor）** 与 **调研模型（Researcher）** 并保存（执行/调研模型默认继承主会话模型）。
2. 新建会话时，点击输入框旁的模式选择器并选择 **「AgentX Orchestrator（强规划·弱执行）」**。
3. 需要多 Worker 并行时，在会话模型菜单开启**「使用智能体团队」**，配合 `team_task_*` 共享任务板推进。

## 许可证

[MIT](./LICENSE) © 2026 Mlte0907
