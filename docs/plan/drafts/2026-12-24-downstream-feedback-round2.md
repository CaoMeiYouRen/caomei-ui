# 2026-12-24 下游反馈第二轮收集与规划输入（只读快照）

> **性质**：只读回收记录 / 规划输入（`docs/plan/drafts/`），**不登记阶段、不标进行中、不构成实现或发布授权**。本轮不改运行代码、不装依赖、不修改下游仓库、不创建 issue/PR、不 push、不发布。
> **基线**：`master @ 86e3d111`（`origin/master` 同步、工作区干净）；`latest = 1.9.0`（2026-12-20 发布）；**当前无进行中阶段**（Phase 67 已于 2026-12-22 归档，9 / 9；不发布）；本仓 open issue / PR = 0 / 0；周回归最近一次 success 为 2026-12-20（`0370053e`，早于 Phase 67 之后未发布的改动）。
> **前序**：[2026-12-20 七家下游反馈汇总](./2026-12-20-downstream-feedback-consolidated.md)、[2026-12-21 1.9.0 后下游反馈复核与下一阶段规划草案](./2026-12-21-next-stage-planning.md)、[Phase 67 归档批次](../../design/governance/2026-12-22-phase67-archive.md)、[Phase 67 M3-2 1.9.0 下游反馈回收](../../design/governance/2026-12-21-phase67-m3-2-downstream-1.9.0-feedback.md)。
> **后续**：[2026-12-24 下一阶段（待裁定）规划草案](./2026-12-24-next-stage-planning.md)。

## 1. 收集范围与方法

- **下游范围**：`caomei-auth`、`momei`、`dependfix`、`caomei-todo`、`afdian-linker`、`rss-impact-next`、`local-super-agent`（共 7 家）。
- **只读方式**：各仓 `git status --porcelain`、`git log`、`package.json`、`pnpm-lock.yaml` 当前 `caomei-ui` 版本、`docs/plan/*` / `docs/design/governance/*` / 迁移记录；`gh repo view` / `gh pr list` / `gh issue list` 只读查询；不读取 `.env`、不打印 token/secret、不写入下游仓库、不创建或关闭 issue/PR。
- **时间口径**：快照时间为 **2026-12-24**（Asia/Shanghai）；各仓 HEAD 与工作区为逐仓只读读取时点，非同一秒快照。采集期间多家下游继续推进，本表按末次读取时点记录 HEAD 与状态（`caomei-todo` `3e42de2`、`afdian-linker` `d74c16d`、`rss-impact-next` `275fa99`、`local-super-agent` `6302418`）。**脏工作区仅作时点观察、不构成验收证据**：`caomei-todo` 12 项未提交（文档、`package.json` 脚本与 MSTodo apply 脚本在途）；其余 6 家工作区干净。
- **本仓只读基线**：`npm view caomei-ui version dist-tags` → `latest = 1.9.0`、`v1.9.0..HEAD` 共 28 个提交未发布；`git tag` 仅至 `v1.9.0`；`gh run list --workflow regression-weekly.yml` 最近 3 次均 success（最新 2026-12-20，head `0370053e`）；`audit-state.json`：`lastUiAudit` / `lastReleaseUiAudit` 2026-12-20 pass、`lastSecurityAudit` 2026-12-18 pass、`nextAudit` 2026-12-25。

## 2. 七家下游 2026-12-24 只读快照

> 沿用发布指南 §10.1 升级反馈回流五列范式（证据列放在每行末尾；下游文件路径为外部仓相对路径，仅作证据引用）。

| 下游 | 版本与提交 | 适配动作 / 反馈 | 视觉基线 / 关键流处置 | 待下游后续动作 / 未覆盖（含证据） |
| :--- | :--- | :--- | :--- | :--- |
| `caomei-auth` | 精确 `1.9.0`（lock `1.9.0`）；HEAD `8671b098`（2026-12-23）；工作区干净 | 已完成 1.9.0 升级（`7271b20b` / `05be2bcb`）：Select 必填改用 `:required` / `:name` / `:invalid`，UI-03 真实浏览器复测通过；`eslint-config-cmyr` 3.0.0 / `domutils` 处置 / Node 26.15.1 镜像等工具链收尾（`4be5e6ba` / `9dbe2746` / `5633477d` 等）；无新上游缺陷 | 550 条视觉基线分批复跑全部通过、未更新基线；CI 固定容器为最终依据 | 可移除 `components/admin/oauth/create-application-dialog.vue:412-413` 的冗余 `--caomei-multi-select-max-width: none`；`dialog-layers.ts` 显式 1003/1005 按 2026-12-20 契约保留（迁 `--caomei-z-global` 后再评估退役）；未用 `DataTable.tableStyle` / `Rating`；open issue 仅 #114 讨论帖。证据：`caomei-auth/docs/design/governance/2026-12-21-caomei-ui-1.9.0-upgrade.md`、`package.json:95`、`gh issue list` |
| `momei` | `^1.8.0`（lock `1.8.0`）；HEAD `764fb9e1`（2026-12-24）；工作区干净 | **尚未升级 1.9.0**；下一阶段候选 H「caomei-ui 1.9.0 升级与 1.8.0 绕过收敛」已登记（待用户选定阶段组合，2026-12-24 事实同步仍为候选）；同批已升级 `eslint-config-cmyr` 3.0.0（`ee23b131`）；本次无新增上游缺陷反馈 | 1.8.0 阶段 98 视觉回归已通过（2026-12-19 记录）；1.9.0 未复跑 | 升级后可移除 `pages/admin/migrations/link-governance.scss:59-64`（`--caomei-multi-select-max-width` 在 `:64`）的 `--caomei-multi-select-max-width: 100%` 并评估 `DataTable.tableStyle` 替代深选择器；`zIndex: 1003` 等显式覆盖暂留；页面级反馈 / 可选 peer `kernel` 待输入；open PR 含 #1221（bump eslint-config-cmyr，非新问题）。证据：`momei/docs/design/governance/2026-12-16-phase99-candidates.md` §候选 H、`package.json:144`、`pnpm-lock.yaml:5375` |
| `dependfix` | `apps/platform` 精确 `1.8.0`（lock `1.8.0`）；HEAD `00f890ee`（2026-12-24）；工作区干净 | **仍 1.8.0**，未升 1.9.0（本轮未查到 1.9.0 升级候选）；已完成 Vitest 5 / `eslint-config-cmyr` 3 / `domutils` 覆盖（`a7195d65` / `0876a301`）；1.9.0 发布时 Downstream Compat 三家 success（含本仓 typecheck/build）；无新增上游缺陷 | 关键流 / 视觉均未覆盖（无 e2e/视觉脚本；`inert` 手势本地人工复核） | 1.9.0 升级待排期；现有 workaround 仍在：`apps/platform/app/assets/styles/_caomei-tokens.scss` 的 `--caomei-select-max-width: none` / `--caomei-date-picker-max-width: none`、`apps/platform/app/pages/pr-checks.vue:644-645` 与 `alerts.vue:638-654` 的 `:deep(.caomei-data-table__table …)` / `:deep(.caomei-tag__content)`；open issue #331、PR #357 为既有事项。证据：`dependfix/apps/platform/package.json:54`、`pnpm-lock.yaml:4379`、`docs/plan/todo.md`（M87 进行中） |
| `caomei-todo` | `^1.8.0`（lock `1.8.0`）；HEAD `3e42de2`（2026-12-24）；工作区 12 项未提交（文档、`package.json` 脚本与 MSTodo apply 脚本在途，只读快照） | **仍 1.8.0**；M8 数据迁入与边界收口 2026-12-24 验收归档（12 / 12，`3e42de2` 提交归档）；2026-12-24 侧栏布局 UI 审计 Pass 并登记 **1 条新观察**：`Drawer` 关闭按钮视觉盒 21.3×21.3px（组件自带 `caomei-hit-target` 扩展，非本轮回归，未改组件库，下游记 `deferred`）；无阻断性上游缺陷 | 侧栏审计覆盖 1440/1366/1280、移动 390 抽屉与亮/暗，22 张基线更新；1.8.0 既有视觉基线通过；下游关键流/视觉未纳入本仓 Compat（Phase 67 M3-1 仅 `typecheck` + `build`） | 升级 1.9.0 后：「全屏 Dialog」B10 可改用 `maximizable`；`components/task-detail-view.vue:1341` 的 `--caomei-select-max-width: none` 可按需复核；`B41`（非 auto 主题 hydration mismatch）为下游问题、`deferred`；`B03` 真机未验；下阶段规划草案（2026-12-24）待用户裁定。证据：`caomei-todo/docs/audits/2026-12-24-ui-sidebar-layout.md`、`docs/audits/2026-12-24-m8-acceptance.md`、`docs/plan/backlog.md`（B03/B10/B41） |
| `afdian-linker` | `^1.9.0`（lock `1.9.0`）；HEAD `d74c16d`（2026-12-24）；工作区干净 | 迁移 S0–S6 已收口；T1/T2 完成；**T3 暗色模式与 i18n（I1–I8b）全部完成**（2026-12-24，浅/暗 18 张基线连续两次 PASS；真实浏览器审计通过）；**T4 已授权启动，T4a 首切片完成**（版本化迁移/备份恢复回滚演练与安全加固，32 文件 / 177 例通过），T4b–T4d 待后续；无新增上游缺陷 | T3 使用 `caomei-ui` 1.9.0 主题 token / `.dark` / `useTheme` / `CaomeiConfigProvider` / `CaomeiLanguageSwitcher`；18/18 基线浅色 + 新增 en/暗色视觉证据；T4 计划补 axe/WCAG 与 en×暗色矩阵 | 已解释为设计边界（非缺陷）：`CaomeiConfigProvider` 无主题 prop（由模块/CSS/根 class 管理）；`CaomeiLanguageSwitcher` 只覆盖内建语言、不含应用路由/文案；`html:root` 品牌覆盖须作用域化以免压过暗色 token（T3 已在 `assets/caomei-theme.css` 按 N8 契约处理）；本地 workaround 尚存：`pages/admin/plans.vue:780` `--caomei-select-max-width: 100%`、`ProgressSpinner` 尺寸 CSS 变量引用、T4 待补 axe 依赖。证据：`afdian-linker/docs/plan/2026-12-20-caomei-ui-migration-plan.md` §8/§13、`docs/plan/drafts/2026-12-23-t3-dark-i18n-plan.md`、`docs/plan/todo.md`（T4）、`package.json:43` |
| `rss-impact-next` | 精确 `1.9.0`（lock `1.9.0`）；HEAD `275fa99`（2026-12-24）；工作区干净 | 阶段 1（S1.0–S1.4）完成并通过 Review Gate；**阶段 2（2A–2F Hook 与自定义查询）2026-12-22 完成**（页面、i18n、E2E、a11y 均通过）；2026-12-23 升级 TS 6 / ESLint 10 / Vitest 5（`a2d4ce6`）、同步 Node 要求（`daef488`）；2026-12-24 新增**阶段 3 实施规划草案**（未立项，待用户裁定 §7）；无新增上游缺陷 | playwright E2E stage2 12 passed、a11y 18 passed、stage2 visual 3 passed（2026-12-22 证据）；阶段 1 业务页 Playwright + axe 已通过 | 阶段 3（管理端/旧库迁移/Docker/首个发布）实施规划草案已登记但尚未启动；阶段 4（AI 可选）未启动；阶段 2 遗留（Docker `minify-docker.mjs`、浏览器缓存映射等）为下游自身事项；未接入本仓 Compat 矩阵；无本地 caomei-ui workaround 记录（仅合理使用 `--caomei-select-max-width` 业务宽度覆盖）。证据：`rss-impact-next/docs/plan/todo.md`、`docs/plan/drafts/2026-12-24-phase3-admin-migration-delivery-implementation-plan.md`、`docs/plan/roadmap.md`、`package.json:43`、`docs/design/ui-framework.md` |
| `local-super-agent` | `^1.7.0`（lock `1.7.0`）；HEAD `6302418`（2026-12-24）；工作区干净；**无 git remote** | **仍 1.7.0**，未做 1.8/1.9 升级评估；正式下游身份/兼容面未确认（无远端，不能进入 Downstream Compat）；近期工作为控制台/决策/安全/依赖升级，未改 caomei-ui；无新增上游缺陷 | 无 1.9.0 复跑；控制台 workaround 仍在 | Toast 300ms 本地去重（`app/utils/error-toast.ts:26` `ERROR_TOAST_DEDUPE_WINDOW_MS = 300`）+ ≤900px 左上定位 CSS（`app/assets/css/main.css:94-115`）仍在；Dialog 使用本地 `submitting` + 按钮 disabled/loading；后端/控制台其它待办（如 Phase E、安全脱敏）与本库无关；`docs/plan/backlog.md:152` 的「caomei-ui 会话因扩展预算耗尽停止响应」是 Gateway 僵尸任务缺陷，不是 caomei-ui 组件库缺陷。证据：`local-super-agent/package.json:35`、`pnpm-lock.yaml:2429`、`app/utils/error-toast.ts`、`app/assets/css/main.css:94-115` |

## 3. 与 2026-12-22 快照的变化

| 下游 | 2026-12-22 快照 | 2026-12-24 快照 | 变化归类 |
| :--- | :--- | :--- | :--- |
| `caomei-auth` | 1.9.0 升级 + UI-03 复测（HEAD `06858a6b`） | 仍 1.9.0；HEAD `8671b098`；工具链/安全收尾完成 | 无上游反馈变化；下游自身维护继续 |
| `momei` | 1.8.0，候选 H 待选 | 仍 1.8.0；候选 H 仍待用户选定阶段；`eslint-config-cmyr` 已 3.0.0 | 未升级（下游阶段选择未决），非上游缺口 |
| `dependfix` | 1.8.0，无新增反馈 | 仍 1.8.0；无 1.9.0 升级排期；workarounds 不变 | 未升级，非上游缺口 |
| `caomei-todo` | 1.8.0、视觉通过；B41/theme CSS 待复测 | 仍 1.8.0（HEAD `3e42de2`，工作区有在途改动）；M8 归档；侧栏审计新增 `Drawer` 关闭按钮视觉盒 21.3px 观察（`deferred`，非回归） | 未升级；**新增低优先观察 K1** |
| `afdian-linker` | 1.9.0，S0–S6 收口，暗色/i18n 后置 | 1.9.0（HEAD `d74c16d`）；**T3 暗色 + i18n 完成**（2026-12-24）；T4a 首切片完成 | 下游推进，无新增上游缺陷；解释若干设计边界 |
| `rss-impact-next` | 1.9.0，阶段 1 完成，阶段 2 规划中 | 1.9.0（HEAD `275fa99`）；**阶段 2 全部 2A–2F 完成**；阶段 3 实施规划草案新增（未立项）；工具链到 TS6/ESLint10/Vitest5 | 下游推进，无新增上游缺陷 |
| `local-super-agent` | 1.7.0，工作区 14 项未提交 | 仍 1.7.0；工作区已干净（HEAD `6302418`）；workarounds 不变；仍无 remote | 仍未升级，身份待确认 |

## 4. 分类摘要

- **已升级 1.9.0 并复验（3 家）**：`caomei-auth`、`afdian-linker`、`rss-impact-next`；均未报告新的 1.9.0 上游缺陷；`afdian-linker` T3 仅确认若干设计边界（`CaomeiConfigProvider` 无主题 prop、`CaomeiLanguageSwitcher` 只覆盖内建语言、`html:root` 覆盖须作用域化），不构成缺陷。
- **仍停留 1.8.0（3 家）**：`momei`（候选 H 待选）、`dependfix`（无 1.9 升级排期）、`caomei-todo`（M8 完成，9 升级未排期）——属下游未升级，**不是上游真实缺口**；其 workaround（MultiSelect 宽度 token、DataTable 深选择器、B10 全屏 Dialog、B41 hydration）在升级 1.9+ 后可评估收敛。
- **仍停留 1.7.0（1 家）**：`local-super-agent`——无 remote、正式下游身份未确认；Toast 去重/窄屏定位与 Dialog `submitting` workaround 仍在，已由 Phase 67 M2-4 文档 recipe 承接；升级评估待排期。
- **本仓真实缺口 / 待发布修复**：2026-12-24 无新增已确认上游缺陷；上一轮确认的 N7（`DataTable.setPageSize` 双 `page`，`9747cf5b`）与 N13（`Button` reduced-motion，`beb4415e`）已在 Phase 67 修复并合入 `master`，**截至 1.9.0 尚未发布**；N8/N14/N9/N10/N11/N4 文档 recipe 也已合入未发布。
- **新增观察 K1（低优先，非缺陷）**：`caomei-todo` 2026-12-24 侧栏审计记录 `Drawer` 关闭按钮视觉盒 21.3×21.3px（已有 `caomei-hit-target` 不可见扩展，实际命中区口径 ≥24px；下游 `deferred`，建议升级或严格视觉盒审计时复核）。已登记 Backlog §1.5 条件项，不构成必须立即修复项。
- **不将未验证假设写成已解决**：`caomei-todo` theme CSS 404 仍无 1.9.0 复测证据（仍 1.8.0）；`momei` / `dependfix` workaround 是否可移除待各自升级后验证；`local-super-agent` 仍 1.7.0，未复测 1.9 行为。

### 4.1 下游 workaround 与 1.9.0 能力对照

| 下游 | workaround / 依赖 | 1.9.0 / Phase 67 对应能力 | 现状与归属 |
| :--- | :--- | :--- | :--- |
| `caomei-auth` | `--caomei-multi-select-max-width: none`（`create-application-dialog.vue:412-413`） | 1.9.0 已移除根声明，可只留 `--caomei-select-max-width` | 可移除（下游动作）；显式 `dialog-layers.ts` 保留 |
| `momei` | `--caomei-multi-select-max-width: 100%`（`link-governance.scss:64`，同处 `:59` 还有 `--caomei-select-max-width: 100%`） | 1.9.0 已修；Phase 67 文档补充覆盖契约 | 待 1.9 升级后移除 |
| `dependfix` | `_caomei-tokens.scss` 双 max-width、`pr-checks.vue` / `alerts.vue` `:deep` 覆盖 | `tableStyle`（1.9.0）可替代表格深选择器；`Tag`/`DatePicker` 无新 API | 待升级评估；不强制 |
| `caomei-todo` | `--caomei-select-max-width: none`、`B10` 全屏 Dialog 配方、`B41` hydration | `Dialog.maximizable`（1.9.0）；`B41` 属下游 | 升级后可用 `maximizable`；`B41` 下游另案 |
| `afdian-linker` | `plans.vue:780` select 宽度、ProgressSpinner 尺寸 CSS 变量 | 1.9.0 已含全部所需能力（required / maximizable / registerLocale / 主题 token） | T3 暗色/i18n 已验证；T4 补 axe/完整基线 |
| `rss-impact-next` | 仅业务性 `--caomei-select-max-width` 档位覆盖 | 1.9.0 全部采用（`maximizable`、`required`、i18n、暗色） | 阶段 2 完成，无遗留上游项 |
| `local-super-agent` | 300ms 去重 + ≤900px 左上定位 + 本地 `submitting` Dialog | Phase 67 M2-4 已交付文档 recipe；`busy`/`dedupeKey` API 未纳入（D3） | 1.7.0 未升级；按 1.7/1.8 差距另评估 |

## 5. 本仓自身状态（2026-12-24）

- **已发布**：`latest = 1.9.0`（2026-12-20 发布，tag `v1.9.0`）；npm dist-tags 为 `latest: 1.9.0` / `next: 1.0.0-rc.1`（历史预发布残留，不影响发布）。
- **未发布的 `master` 内容**：`v1.9.0..HEAD` 共 28 个提交（无 `feat` / breaking，按 semantic-release 口径为 patch 候选，规划中按 **1.9.1** 称呼）：
  - Phase 67 已归档：N7 `DataTable.setPageSize` 修复（`9747cf5b` / 测试 `61e7e4e1`）、N13 `Button` reduced-motion（`beb4415e`）；N8 样式覆盖契约、N14/N4 文档、N9 selection remap recipe、N10/N11 Dialog/Toast recipe（`866a2a91` / `c04946e5` / `03eeb3a3` / `820ec88f` / `b8b2dcbd`）；M3-1 `caomei-todo` 纳入 Downstream Compat（尚未真实 run）；M3-2 1.9.0 反馈回收；M4-1 移动回归（仅测试夹具宿主样式修正）。
  - Phase 67 之后：AGENTS §9.4 引用化（`1f4116c8`）；`eslint-config-cmyr` 3.0.0（`31498912`）；Vitest / coverage-v8 5.1.2（`369a17cb`）；engines `^22.13.0 || >=24` + README badge/正文 + 中英指南与 `node-engines` 契约测试（`be6ab1d7`）；`domutils` 安全 override（`ce19cc89`）；移除 `todo.yml`（`86e3d111`）。
- **待发布前注意**：最新周回归为 2026-12-20 的 `0370053e`，**早于上述未发布改动**，按发布指南发布窗口须在待发布 HEAD 上重跑/确认周回归（并复核 `check:audit-gate` 与安全告警；`nextAudit` 为 2026-12-25）；`engines` 范围收紧与 Vitest/安全修复须写入 1.9.1 升级注意 / 发布说明。
- **Backlog 仍开放候选（摘要）**：N2 `Switch loading`、N3 `Textarea/Input showCount`、N4 `ProgressSpinner` 任意 `size` API、N9 `selectionKey` 等可选 API、N10 `Dialog busy` API、N11 `Toast dedupeKey/update` API（D3 后仍仅单仓证据）；D2 面板 `visualViewport`、真机验收、`DatePicker` 禁用日期、RTL 等条件项；新增 K1 `Drawer` 关闭按钮视觉盒观察；Compatible 扩面（`rss-impact-next` / `afdian-linker`）尚未登记，作为规划候选交用户裁定。
- **审计与质量状态**：`lastUiAudit` / `lastReleaseUiAudit` 2026-12-20 pass、`lastSecurityAudit` 2026-12-18 pass、`nextAudit` 2026-12-25；open Dependabot/Code Scanning 告警 0（`domutils` #92 已 fixed）；本仓 open issue / PR = 0 / 0。

## 6. 证据边界与未覆盖

- **未覆盖**：未运行下游测试/构建/视觉（除读取其已登记结果）；未连接真实外部服务；未验证 `caomei-todo` 1.9.0 表现（未升级）；未复测 `local-super-agent` 1.7.0 在 1.9 的行为；未验证 `rss-impact-next` / `afdian-linker` 是否可在本仓 Downstream Compat 工作流实际通过（需后续只读确认与真实 run）；未读取任何 `.env` 或密钥。
- **时点性**：下游工作区与提交会继续变化；`caomei-todo` / `afdian-linker` 的未提交文档/脚本改动不纳入结论；后续以各仓最新事实为准并保留快照日期。
- **规划输出**：下一阶段方案对比、推荐切片、优先级、估算与待用户裁定项见 [2026-12-24 下一阶段（待裁定）规划草案](./2026-12-24-next-stage-planning.md)；本轮不登记阶段、不启动实现、不发布。
