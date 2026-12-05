# 下一阶段范围评估（第四十一轮）：下游反馈增强、质量基建与审计复验

> 时间：2026-12-06
> 触发：用户指令「开始下阶段规划」，并完成 D1 ~ D4 决策。
> 性质：**评估记录，不构成阶段登记**。本记录盘点候选、给方案与成本；登记见同批 [Phase 57 登记批次](./2026-12-06-phase57-registration.md)。
> 基线：`master` = `d00efda3`（Phase 56 已归档、无进行中阶段），`latest` = `1.6.0`。

## 1. 现状读数

| 面 | 读数 | 取证 |
| :--- | :--- | :--- |
| 版本 / 发布 | `latest` = `1.6.0`（2026-12-05 经 CI 发布）；下一周末窗口约 2026-12-12/13 | `package.json`；[Phase 56 归档](./2026-12-05-phase56-archive.md) |
| 规划状态 | 无进行中阶段；主窗口 Phase 52 ~ Phase 56 | `docs/plan/todo.md` / `todo-archive.md` |
| 质量门 | HEAD `d00efda3` 的 Test / Deploy / Security Alerts / CodeQL / TODO 均 success | `gh run list` |
| 告警 / 协作 | 0 open issue / 0 open PR / 0 Code Scanning；Dependabot 2（`glob` #85 medium、`minimatch` #86 low），0 critical / high | `gh api`；`pnpm check:security-alerts` |
| 发布门禁 | `pnpm check:audit-gate` **失败**：UI-B01 / UI-B02 为 `fixed` 未 `verified`，`lastReleaseUiAudit = reject` | `audit-state.json`；门禁输出 |
| 审计状态 | UI 最近一次为 `deep` / `Reject`（2026-12-05），findings 已由 Phase 55 修复；安全基线 `lastSecurityAudit` 为空；下次定时审计 2026-12-11 | [审计策略落地](./2026-12-05-audit-policy-adoption.md)；`recurring.md` §2.3 |
| 下游反馈 | `momei`：DataTable `manualSorting` / `#header`·`#footer` / 选择列宽 / 列最小宽、Avatar 档位与图片 attrs；`caomei-auth`：`manualSorting`、分页区间文案、受控排序第三次点击清除、FormItem `required` / label 语义 | 两仓 `docs/plan/backlog.md`（2026-12-05/06 读取） |
| 周回归 | 最近一次手动 run `47501250265` success，但 `mobile-perf` 3 个用例因 E2E job 未先 `pnpm build` 缺 `dist` 非阻断失败；2026-12-04 定时 run `47331662877` 超时取消 | `regression-weekly.yml`；run 记录 |
| 视觉基线 | `VirtualList` 未纳入 `capture:styles` / 视觉采样面；当前采样 398 项 0 差异 | [Phase 56 归档](./2026-12-05-phase56-archive.md) §5 |
| 移动端 | `Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` 仍无页面级证据；`caomei-todo` 无 GitHub 仓库与代码 | [Phase 54 M5-1 复证](./2026-12-04-phase54-m5-1-mobile-evidence.md) |
| 依赖告警根因 | `glob` 告警来自 `commitizen@4.3.2 → glob@7.2.3`，Dependabot 无法自动跨 major（`latest-resolvable` 7.2.3 / `lowest-non-vulnerable` 14.0.6）；`minimatch` 当前锁 11.0.9，最新 11.0.10 | Dependabot run `47542692311`；`pnpm-lock.yaml` |

## 2. 候选清单

| # | 候选 | 证据 | 重要 | 紧急 | 建议 |
| :-: | :--- | :--- | :-: | :-: | :--- |
| C1 | DataTable `manualSorting` 透传 | `momei` 反馈 §2.6（1.4.0 起等待）；`caomei-auth` DataTable 能力清单同项 | 4 | 3 | 排期 |
| C2 | DataTable `#header` / `#footer` 插槽 | `momei` 反馈 §2.8：表格容器内工具条与汇总行无落点 | 4 | 2 | 排期 |
| C3 | DataTable 选择列宽度钩子 | `momei` 反馈 §2.7：PrimeVue 52px vs 本库 34px，整表左移 18px | 3 | 2 | 延后（用户纳入） |
| C4 | DataTable 列 `minWidth` 契约 | `momei` 反馈 §2.7：`column.width` 只落 `th`，缺最小宽 | 3 | 2 | 延后（用户纳入） |
| C5 | DataTable 分页区间文案 + 受控排序第三次点击清除 | `caomei-auth` DataTable 能力清单 | 3 | 2 | 延后 |
| C6 | Avatar `xlarge` 档位与图片 attrs 透传 | `momei` 反馈 §2.1：`loading` / `decoding` 落在包装 `span`，原生懒加载未生效；64px 包装首字母字号仍 16px | 3 | 2 | 延后（用户纳入） |
| C7 | FormItem `required` 语义与 label 点击聚焦 | `caomei-auth` 反馈：`required` 仅视觉标记、label 不聚焦；12 个文件使用 FormItem | 3 | 2 | 延后（用户纳入） |
| C8 | 依赖告警 `glob` / `minimatch` 研判与处置 | Dependabot #85 / #86；`glob` 7.2.3 需跨 major，`commitizen@5.0.2` 改用 `glob@15` 可移除该链 | 4 | 3 | 排期 |
| C9 | 周回归 E2E `pnpm build` 前置与超时复核 | `regression-weekly.yml` 的 E2E job 未 build；最近一次 3 个 `mobile-perf` 非阻断失败；定时 run 曾超时取消 | 4 | 3 | 排期 |
| C10 | VirtualList 纳入视觉 / 计算样式采样面 | Phase 56 §5：新组件未纳入采样面，未重冻结 | 3 | 2 | 延后（用户纳入） |
| C11 | UI 审计复验与发版门禁解除 | `audit-state.json` 仍为 `reject`；Backlog §1.6 为「首排」（5 / 4）；下一次 release 被阻断 | 5 | 5 | 首排 |
| C12 | 安全审计基线（首次专项） | `lastSecurityAudit` 为空；审计策略 2026-12-05 采纳；无 critical / high | 4 | 3 | 排期 |
| C13 | `1.7.0` 发布与三仓复验 | 1.6.0 已发布，下一周末窗口临近；发布门禁依赖 C11 | 4 | 3 | 延后（本轮不发布） |
| C14 | RTL 专项 | `dir` 未贯通、物理方向属性 97 行 / 37 文件；15 ~ 25 文件 / 5 ~ 8 人日 | 3 | 1 | 延后 |
| C15 | 移动端条件候选（`Signature` / `IndexBar` / `Calendar` 事件 / `SwipeNavigate`） | Phase 54 复证：四项页面级证据均不足；`caomei-todo` 未进入开发 | 3 | 2 | 延后 |
| C16 | 7 语母语审校 | 7 语未审校；需外部母语输入 | 3 | 2 | 延后（外部输入） |
| C17 | 真机验收（iOS `dvh` / 惯性 / OTP） | 需设备或真机反馈；本仓不设自研自动化 | 3 | 2 | 延后（外部条件） |
| C18 | `typescript` 7 / `semantic-release` 26 | 均被上游阻塞；`commitizen` 5 为低风险独立项（并入 C8） | 3 | 2 | 延后 |
| C19 | 文档站多版本 / Storybook / Tailwind preset | 架构约束与成本未变 | 2 | 1 | 延后 |
| C20 | momei `kernel` 接入后的下游复验 | 1.6.0 发布说明已要求；需下游仓库先接入 | 3 | 2 | 延后（外部输入） |

**候选覆盖声明**：C1 ~ C20 均有落点；C1 ~ C4、C6 ~ C12 为本轮纳入方向，C5、C13 ~ C20 维持延后 / 条件触发。C3 / C4 / C6 / C7 / C10 的象限建议为「延后」，因用户明确选择而纳入本轮（登记记录保留该差异）。

## 3. 方案草案（不构成登记）

### 方案 A：下游反馈增强 + 质量基建 + 审计复验（用户已选）

| 主线 | 候选 | 说明 |
| :--- | :--- | :--- |
| M1 DataTable 下游反馈 | C1 / C2 / C3 / C4 | `manualSorting`、容器插槽、选择列宽、列最小宽；全部为新增 prop / slot 契约，不改既有默认语义 |
| M2 Avatar / FormItem 反馈 | C6 / C7 | Avatar `xlarge` 与图片 attrs；FormItem `required` / `aria-required` slot props 与 label 聚焦 |
| M3 依赖与回归基建 | C8 / C9 / C10 | `glob` / `minimatch` 研判与 `commitizen` 5 路径；周回归 E2E build；VirtualList 采样面 |
| M4 审计复验 | C11 / C12 | UI 复验并把 findings 更新为 `verified`；安全审计基线 |
| M5 阶段收口 | — | 载体同步、第 62 轮门槛复核、归档 |

**构成**：5 条主线 / 约 **15** 条原子条目；不发布 `1.7.0`。

### 方案 B：审计复验 + 发布（快车道）

- 3 条主线 / 约 8 条：C11 / C12 / C13。
- 优点是尽快解除门禁并发版；缺点是下游反馈继续积压。

### 方案 C：仅 DataTable 下游反馈

- 2 条主线 / 约 8 条：C1 ~ C4 + 文档 / 回归。
- 不解除审计门禁，release 继续被阻断。

### 方案 D：移动端组件扩充

- 以 C15 为主，约 3 ~ 4 条主线。
- **不推荐**：四项候选仍无页面级证据，`caomei-todo` 未进入开发；先做组件会重复「无页面证据先做组件」的风险。

## 4. 用户决策

| 决策点 | 结果 |
| :--- | :--- |
| D1 阶段取向 | **C**：下游反馈增强专项（不发布） |
| D2 DataTable 范围 | **推荐三项**：`manualSorting` + `#header` / `#footer` + 选择列宽 / 列最小宽 |
| D3 附加小项 | **五项全取**：Avatar attrs / FormItem `required` 与 label 语义 / 依赖告警（含 `commitizen` 5 路径）/ 周回归 E2E build 与 VirtualList 基线 / 安全审计基线 |
| D4 发布与审计 | **只做审计复验，不发布 `1.7.0`** |
| 备注 | 询问移动端组件是否继续扩充，或等待 `caomei-todo` 进入开发 |

## 5. 默认落定（无需单独提问）

- 本轮**不发布 `1.7.0`**，不触发 `Release`，不改发布说明与版本句；`latest` 维持 `1.6.0`。
- 审计复验安排在阶段末、代码改动完成后执行；`lastReleaseUiAudit` 更新为本次 `pass` 后，发版窗口超过 7 天须重新复验（门禁常量）。
- 安全审计基线按全局 `security-guardian` + 项目覆盖执行；critical / high 阻断，medium / low 登记。
- DataTable / Avatar / FormItem 的改动全部为**新增 prop / slot / 类型**，不删除、不重命名、不收紧紧 required；默认行为保持现状（`manualSorting` 默认 `false`、选择列宽默认当前 `1%`、`minWidth` 缺省不设）。
- FormItem label 聚焦默认开启（`labelFocus=false` 可关闭），作为行为增强在发布说明标注；不改变 `FormItem` 的 ARIA 结构。
- 依赖变更仅限 dev 侧（`commitizen` 5 与 `glob` / `minimatch` overrides）；不新增运行时依赖。
- 不改下游仓库；下游复验与 workaround 回收留待下一次发布。
- **移动端**：本轮不新增移动端组件。建议等待 `caomei-todo` 进入开发并产生页面级需求后再评估；四项候选维持 Backlog 触发条件，不因「快速开发期」而跳过页面证据。
- 本轮不纳入 C5（分页区间文案 / 第三次点击清除），登记 Backlog。

## 6. 复算

```bash
node scripts/governance/check-audit-gate.mjs
node scripts/release/check-security-alerts.mjs
gh api 'repos/CaoMeiYouRen/caomei-ui/dependabot/alerts?state=open&per_page=100' --jq '[.[] | {number, severity: .security_advisory.severity, package: .dependency.package.name}]'
gh run list --workflow=regression-weekly.yml --limit 3
pnpm exec vitest run src/components/data-table src/components/avatar src/components/form
```

## 7. 非目标（本轮）

- 不发布 `1.7.0`，不触发 `Release`，不改版本句 / CHANGELOG。
- 不做 RTL、7 语母语审校、真机验收、`typescript` 7 / `semantic-release` 26、Storybook / 多版本文档 / RUM。
- 不新增移动端组件；不做 `Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate`。
- 不做 DataTable 分页区间文案与受控排序第三次点击清除（C5 回 Backlog）。
- 不做破坏性 API 变更；不改下游仓库；不新增运行时依赖。

## 8. 关联

- [Phase 57 登记批次](./2026-12-06-phase57-registration.md)
- [Phase 56 归档](./2026-12-05-phase56-archive.md)
- [UI 设计审计（2026-12-05）](./2026-12-05-ui-design-audit.md)
- [审计策略落地](./2026-12-05-audit-policy-adoption.md)
- [Backlog](../../plan/backlog.md) / [长期任务](../../plan/recurring.md)
