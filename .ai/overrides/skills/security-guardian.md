# security-guardian 项目覆盖

> 全局 `security-guardian` 的四类任务路由、审计节奏与 `references/` 照常执行；本文件只写项目安全面、命令、证据与项目判据，冲突时以本文件为准。

## 1. 项目安全面

- 形态：Vue 3 组件库 + 公网文档站；无登录、会话、权限、租户边界或服务端数据写入。
- 主要安全面：
  - 依赖与发布供应链：`pnpm-lock.yaml`、构建脚本、`semantic-release`、npm Trusted Publishing（OIDC）、GitHub Actions 权限。
  - 文档站与示例：VitePress Markdown、演示 iframe / 外链、示例中的 HTML 注入面。
  - 浏览器运行时：组件自身不发起网络请求；如新增请求、文件访问或富文本能力，按外部请求与输入处理审计。
  - 密钥与凭据：仓库禁止提交 `.env*`；发布 token 只存在于 GitHub secret 或本地 `.env.local`（gitignored）。

## 2. 审计节奏

- 等级、周期与发版门禁以 `AGENTS.md` §7.1 和 [审计规范](../../../docs/standards/audit.md) 为准；本文件不重复周期数值。
- 安全周任务由 OpenChamber 定时任务执行；已知 critical / high 告警由 `pnpm check:security-alerts` 在 release 前独立阻断。
- 安全敏感改动（依赖 / 脚本 / workflow / 密钥 / 外部请求 / 输入处理）至少触发一次专项审计；修复落地后按全局技能 D 类复验。

## 3. 项目命令与证据

| 用途 | 命令 |
| :--- | :--- |
| 发布前告警门禁 | `pnpm check:security-alerts`（缺 `SECURITY_ALERTS_TOKEN` 即 fail-closed） |
| 依赖漏洞扫描 | `pnpm audit --audit-level moderate` |
| 许可证与声明 | `pnpm check:licenses` |
| Dependabot 策略 | `pnpm check:dependabot-policy` |
| 构建产物冒烟 | `pnpm check:build` |

- 审计摘要落 `docs/design/governance/`；原始证据可落 `test-results/`（gitignored），结论与关键实测值必须回写已纳入版本控制的位置。
- 豁免台账：`.github/security-alerts-exemptions.json`；critical 不得豁免，high 按 `no-fix` / `hard-fix` / `false-positive` 分类留痕。

## 4. 项目特有反模式

- 以“组件库没有后端 / 没有登录”为由跳过供应链、构建脚本、发布 OIDC 与文档站注入面。
- 只跑 `pnpm audit` 或只升级依赖，不做告警研判、修复复验与同类入口扫描。
- 把 npm 发布成功当作供应链安全证明；忽略 GitHub Actions 权限、`persist-credentials` 与 token 作用域。
- 把本地 `.env.local`、发布 token 或完整告警详情写进仓库、日志或 issue。

## 5. 交付前项目检查

- [ ] 已覆盖依赖 / 发布链 / 文档站 / 浏览器运行时 / 密钥五个面，或说明不适用。
- [ ] 告警结论使用全局技能的五档处置，并附可复现命令。
- [ ] 修复类改动按全局技能 D 类复验（失败前用例 / 绕过用例 / 对称入口 / fail-closed）。
- [ ] 审计摘要与 [Backlog](../../../docs/plan/backlog.md) / [待办事项](../../../docs/plan/todo.md) 的 finding 状态已同步。
