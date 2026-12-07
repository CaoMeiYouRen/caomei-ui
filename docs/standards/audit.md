# 审计规范

本文档定义 caomei-ui 的安全审计与 UI 审计参数、调度、证据与发版门禁。通用政策以 `AGENTS.md` §7.1 与上游 [audit-cadence](https://github.com/CaoMeiYouRen/cmyr-skills-agents/blob/master/standards/audit-cadence.md) 为准；本文件只写项目侧执行口径。

## 1. 项目参数

项目参数（`tier` / `externalExposure` / `securityCadence` / `uiCadence` / `lastAudit` / `nextAudit` / `confirmedBy` / `confirmedAt` / `evidencePath`）以 `AGENTS.md` §7.1 为唯一声明，本文件不重复；可变审计状态（`lastAudit` / `nextAudit` / findings）以 `docs/design/governance/audit-state.json` 为准。

判定依据：本项目是多个下游项目依赖的组件库，文档站公网可访问，符合 `important` 与 `public-web`。外部暴露面或认证方式变化时立即重评；否则每年至少复查一次。不得静默降级为 `normal`。

## 2. 调度

- **周审计**：每周五 09:00（Asia/Shanghai），由 OpenChamber 定时任务触发。范围 = 本周变更定向审计 + 轻量巡检；无 UI 变更时只做治理与安全巡检。`nextAudit` 指下一次周审计日期。
- **月审计**：每月 1 日 09:00（Asia/Shanghai），由 OpenChamber 定时任务触发。范围 = 至少一次 `deep` UI 审计 + 安全基线复核。
- **发版前**：每次发版前至少一次 UI 审计，深度按改动面选择（见 §3）；结果写入机读状态的 `lastReleaseUiAudit`。
- GitHub Actions 只运行确定性脚本（`regression-weekly.yml` / `security-alerts.yml` / `pnpm check:audit-gate`），不调用 AI 能力。AI 审计在 OpenChamber 定时任务中执行。

## 3. 触发与深度

安全审计触发：登录 / 会话 / 权限 / 输入校验 / 数据写入 / 文件访问 / 外部请求 / 密钥 / 日志脱敏 / 安全配置改动；Dependabot / Code Scanning / 安全公告；外部访问面变化；安全修复落地。

UI 审计触发：页面 / 组件 / 布局 / 表单 / 弹窗 / 表格 / 导航新建或修改；排版 / 间距 / 响应式 / 暗色 / i18n / 动效 / 组件语义变化；设计 token、主题、字体、图标体系改动；每次发版前。

| 改动面 | 最低深度 |
| :--- | :--- |
| 单组件、局部样式、纯 token | `quick` |
| 页面、表单、表格、响应式、弹窗 | `standard` |
| 排版 / 布局 / i18n / 主题 / 跨路由 / 设计系统 | `deep` |

纯视觉回归（`toHaveScreenshot`）只证明相对基线没有漂移，不构成 UI 审计。

## 4. 证据

- 审计摘要：`docs/design/governance/YYYY-MM-DD-<scope>-audit.md`，必须被 [治理索引](../design/governance/index.md) 收录。
- 机读状态：`docs/design/governance/audit-state.json`，记录最近一次 UI 审计、发版前审计、findings 状态与 `nextAudit`。
- 原始证据：`test-results/` 或 `artifacts/`（均被 `.gitignore` 忽略），摘要中给出可复跑命令与关键实测值。
- 发版前审计（`lastReleaseUiAudit`）结论为 `Reject` 时不得发版；`lastUiAudit` 的结论只作追溯，不单独阻断（门禁只校验其结构）；发布阻断项必须 `verified`，warning 可登记为 follow-up。`releaseBlocking: true` 的 warning 按发布阻断项处理，同样必须 `verified`。

## 5. 发版门禁

`pnpm check:audit-gate` 读取 `audit-state.json` 并执行以下判定，任一失败即中止发布：

- `tier` 不是 `important`，或 `externalExposure` 不是 `public-web`；本项目不接受降级；
- `findings` 中存在 `releaseBlocking: true` 且状态不是 `verified` 的条目；
- `lastReleaseUiAudit` 缺失、结论不是 `Pass`、深度低于 `standard`，或日期早于最近一次发布；
- `lastReleaseUiAudit.revision` 缺失或不是 HEAD 的祖先；是否覆盖本次发布 diff 由发版前审计任务确认；
- `lastReleaseUiAudit` 距今天超过 7 天（脚本常量，状态文件不得放宽）；
- `lastUiAudit` 结构不一致：缺字段、`date` 非法或晚于今天、`depth` 不在 `quick` / `standard` / `deep`、`result` 不在 `pass` / `reject`、`record` 不存在，或记录文件名的日期前缀与 `date` 不符；`revision` 若声明则不得为空字符串（**只校验结构，不判定结论强弱**）。

门禁接入点：

- CI 发布：`.github/workflows/release.yml` 在安全告警门禁之后执行；
- 本地手动发布：`pnpm release:manual` 的 `preflight` 与 `publish` 均执行；
- 状态更新：由周审计 / 月审计 / 发版前审计任务写入，人工不得把未验证项改为 `verified`。
- 安全周期由 OpenChamber 周任务执行；release 侧的已知 critical / high 告警由 `pnpm check:security-alerts` 独立阻断，本门禁不重复判定 `lastSecurityAudit` 新鲜度。
- 仓库无 `v*` tag 时按首次发布处理，跳过“审计晚于最近发布”比较；git 读取失败则门禁 exit 2（fail-closed）。

## 6. 状态文件约定

`audit-state.json` 的 `lastUiAudit` 记录最近一次 UI 审计，`lastReleaseUiAudit` 记录最近一次发版前 UI 审计，`lastSecurityAudit` 记录最近一次专项安全审计（供周任务追溯，不参与 release 门禁；脚本只对其做结构提示——记录缺失 / `date` 非法或晚于今天 / `result` 非 `pass` 或 `reject` / `record` 缺失或不存在 / 记录文件名日期前缀不符 / 显式 `depth` 非法，均以「提示（不阻断发布）」打印；安全审计不分档，缺 `depth` 不算错）。`lastUiAudit` 参与 release 门禁，但同样只做结构校验。`tier` / `externalExposure` / `confirmedBy` / `confirmedAt` / `uiCadenceDays` 是 `AGENTS.md` §7.1 的机器镜像，门禁会校验取值；政策正文仍只在 `AGENTS.md`。`findings.blockers` 与 `findings.warnings` 中的条目使用 `open` / `fixed` / `verified` / `deferred` 四态；`deferred` 不得用于 `releaseBlocking` 条目。`uiCadence` 是人类可读节奏，门禁实际使用脚本常量 7 天；状态文件不得用 `uiCadenceDays` 放宽。

审计任务只更新审计记录与状态，不修改组件源码。发现发布阻断项时，登记到 [Backlog](../plan/backlog.md) 与 [待办事项](../plan/todo.md) 的未完成项汇总，不在审计任务中直接修复。

## 7. 上游关系

本项目采纳上游 `CaoMeiYouRen/cmyr-skills-agents` 的审计节奏政策，记录上游 commit `8821168`。不跟随上游主分支：升级审计政策或全局技能时先复核差异，再更新本文件与 `AGENTS.md` §7.1。CI 不安装全局技能。

## 8. 相关

- [安全规范](./security.md)
- [测试规范](./testing.md)
- [AI 协作规范](./ai-collaboration.md)
- [发布指南](../guide/release.md)
- [长期任务](../plan/recurring.md)
