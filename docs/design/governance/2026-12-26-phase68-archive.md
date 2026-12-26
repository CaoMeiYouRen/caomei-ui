# Phase 68 归档批次（下游兼容扩面与可选 API 判定）

- **时间**：2026-12-25 登记，2026-12-26 完成并归档
- **授权**：用户 2026-12-25 通过收件箱决策卡（`dig_963799ec` / `dec_80c0f3fd`）选择**「方案 B + 两仓最低面扩面（推荐）」**；用户 2026-12-26 指示继续完成剩余可推进条目（M1-2 / M1-3 / M2-1），全部为只读回收 / 判定表 / 文档，未改动公共 API、组件、样式、下游仓库或 AGENTS.md；不 push、不发布、不触发 release / `workflow_dispatch`
- **登记**：[Phase 68 登记批次](./2026-12-25-phase68-registration.md)
- **归档**：`docs/plan/archive/todo-archive-phases-68.md`；同步 `docs/plan/todo-archive.md`、`docs/plan/archive/index.md`、`docs/plan/roadmap.md`、`docs/plan/todo.md`、`docs/plan/recurring.md`
- **发布**：**本阶段不发布**；`latest` 维持 `1.9.0`（2026-12-20 发布）
- **范围口径**：**2 条主线 / 4 条原子条目**（构成对账 3 + 1 = 4）

## 1. 交付总览

| 主线 | 原子条目 | 交付 | 交付提交 | Review Gate |
| :--- | :-: | :-: | :--- | :--- |
| M1 下游联动与兼容扩面 | 3 | 3 / 3 | `55ab6347` / `d275e7fd` / `5a69ae6d` | 各条目终态 Pass（R1 → R2） |
| M2 可选 API 多仓判定 | 1 | 1 / 1 | `e7841be0` | Pass |
| **合计** | **4** | **4 / 4** | 收口 `e7841be0` | 全部主线终态 Pass |

- 登记提交 `55ab6347`（登记批次与 M1-1 同批）；M1-2 `d275e7fd`；M1-3 `5a69ae6d`；M2-1 `e7841be0`。全部为本地提交（用户 2026-12-26 规则不 push、不发布、不打 tag）。
- 交付提交均通过 husky / commitlint / lint-staged；未使用 `--no-verify` / force。

## 2. 逐主线交付与证据

### M1 下游联动与兼容扩面（3 条，全部交付）

- M1-1 `Downstream Compat` 扩面至 `rss-impact-next` / `afdian-linker` 最低 `typecheck` + `build`（`55ab6347`）：两仓均 PUBLIC / 默认 `master`，根包；矩阵新增两仓最低面（`setup: pnpm exec nuxt prepare`、`typecheck: pnpm typecheck`、`build: pnpm build`、各 30 分钟、`critical-command` / `visual-command` 留空）；工作流头与 `docs/guide/release.md` / `docs/i18n/en-US/guide/release.md` §10 逐仓登记未覆盖原因与风险（rss 需 Playwright Chromium / E2E build 启服务 / 无像素基线；afdian `tests/e2e` 为 vitest 单测、`test:visual` 需 Chromium + 固定 Noto Sans CJK / DejaVu 字体与 4 矩阵调用；`test:a11y` 无矩阵字段）；契约测试断言 6 条目（4 passed）；未改既有 4 家条目 / 步骤 / 触发 / 权限、未改下游、未触发 run。记录见 [M1-1 记录](./2026-12-25-phase68-m1-1-downstream-compat.md)。
- M1-2 7 家下游升级反馈回收与快照同步（`d275e7fd`）：2026-12-26 只读快照（caomei-auth `33688986` 1.9.0 / momei `764fb9e1` ^1.8.0 / dependfix `bd396d06` 1.8.0 / caomei-todo `625ae7f` ^1.8.0 M10 1/6 / afdian-linker `7c02296` ^1.9.0 T4 完成 / rss-impact-next `c73788f` 1.9.0 阶段 3 完成 / local-super-agent `42de157` ^1.7.0 无 remote；7 家工作区干净；无新增上游缺陷）；同步 Backlog §1.8 六行与 caomei-auth workaround 口径。记录见 [M1-2 记录](./2026-12-26-phase68-m1-2-downstream-feedback.md)。
- M1-3 `local-super-agent` 身份与 1.8/1.9 升级只读确认（`5a69ae6d`）：无 git remote、正式下游身份未确认、不进入 Compat；Phase F / GH-1 自身推进；Toast 300ms 去重（`app/utils/error-toast.ts:26`）+ ≤900px 定位（`app/assets/css/main.css:94-115`）+ 4 个 Dialog 本地 `submitting` 可按 Phase 67 M2-4 recipe 迁移；`docs/plan/backlog.md:161` 会话看门狗为 Gateway 缺陷非组件库。记录见 [M1-3 记录](./2026-12-26-phase68-m1-3-local-super-agent.md)。

### M2 可选 API 多仓判定（1 条，全部交付）

- M2-1 可选 API 多仓判定表与 D2 条件记录（`e7841be0`）：N9（4 家受控 selection、2 家本地 id 重映射、无 API 请求）/ N4（3 家使用 CSS 变量）/ N10 / N11 / N2 / N3（各 1 家且有 Phase 67 recipe 或绕行）→ **0 项达 ≥2 家明确 API 需求，6 项全部留 Backlog、不实现 API**；D2 面板 `visualViewport` 无新页面级 / 真机证据，维持条件项。Backlog 裁决「延后」未变。记录见 [M2-1 记录](./2026-12-26-phase68-m2-1-optional-api-decision.md)。

## 3. 未覆盖边界与遗留

- **未发布 / 未发包 / 未触发 release / 未打 tag**；`latest` 维持 `1.9.0`；本批不 push。
- **未触发 `workflow_dispatch`**：rss-impact-next / afdian-linker 新 Compat 条目尚未真实 run（Node `lts/*` 与 engines 匹配、pnpm 11 解析、typecheck/build 实际结果待验证）；`caomei-todo` 首跑同。
- **可选 / 条件项未启动**：可选 API 6 项全部留 Backlog；D2 面板 `visualViewport`、`Drawer` 视觉盒（21.3px）条件项未触发；可选 M1-4 未纳入。
- **只读边界**：未改下游仓库、未读取真实 token / secret；下游快照为 2026-12-26 时点观察。
- **遗留**：下一阶段范围待用户评估与明确授权（不自行立项、不分配 Phase 69）；Compat 首次真实 run、下游升级窗口、`local-super-agent` 身份 / remote、发布授权均待用户后续确认。

## 4. 质量门与长期任务 / Wisdom

- **分级质量门**：M1-1 `GIT_CONFIG_GLOBAL=/dev/null pnpm -s verify:release` exit 0（含 lint / typecheck / lint-md / test:coverage / check:coverage / build / docs:build / governance:check）与 `downstream-compat-matrix` 契约测试 4 passed；M1-2 / M1-3 / M2-1 各批 `lint-md`、`docs:check`、`governance:check`、`check-docs-table-columns`、`check-governance-records`、`check-stage-counts`、`check-stage-progress`、`check-planning-numbers`、`git diff --cached --check`、`check-staging-hygiene` 通过；归档批 `verify:release` 与治理守卫见汇报。
- **第 73 轮长期任务门槛复核（2026-12-26，Phase 68 归档触发）**：已写入 [长期任务 §3](../../plan/recurring.md) 第 73 轮。代码复用：`useLabelAttrs` 23 / `labelAttrs` 17（`.vue` 口径）/ 模板级 `:aria-label="label"` 3（`.vue` 口径）/ 继承契约 15 / 含内联同名字段 68 沿用第 72 轮 / `useFocusControl` 4（`.vue` 口径）/ `useAttrs()` 20；样式重复：`color-mix(in srgb, var(--caomei-color-text) 8%` 2 文件、`field-shell` 消费方 4。待执行批次 0；条件触发维持（Select / Input 轻混合 2 文件 < 3）。
- **Session Wisdom**：`pnpm distill:wisdom --check` → `WISDOM_OK: 4 active entries (threshold 20)`；`pnpm check:distill-archive` → `WISDOM_ARCHIVE_OK: 18 archive sections reconciled`；未达阈值，未迁移 / 删除活跃条目。

## 5. Review Gate

- 各条目终态均 **Pass**（独立 reviewer，`code-reviewer`，`standard`）：
  - M1-1：R1 Pass（0 blocker / 1 warning / 4 suggest；W1 `.session` 与 S1–S4 已处理）→ R2 Pass（0 blocker / 0 warning / 2 残留 suggest）；工件 `artifacts/review-gate/2026-12-25-phase68-m1-1-review.md`。
  - M1-2：R1 Pass（0 blocker / 2 warning / 3 suggest；W2 caomei-auth 口径已修正）→ R2 Pass（0 blocker / 1 warning `.session` 旧残留未关闭，归档前重写 / 3 suggest）；工件 `artifacts/review-gate/2026-12-26-phase68-m1-2-review.md`。
  - M1-3：R1 Pass（0 blocker / 1 warning / 2 suggest；S1/S2 已修正）→ R2 Pass（0 blocker / 1 warning `.session` 旧残留未关闭，归档前重写 / 0 suggest）；工件 `artifacts/review-gate/2026-12-26-phase68-m1-3-review.md`。
  - M2-1：Pass（0 blocker / 1 warning `.session` 旧态残留，归档前重写 / 2 suggest）；工件 `artifacts/review-gate/2026-12-26-phase68-m2-1-review.md`。
- 归档批次独立 Review Gate：R1 **Pass**（0 blocker / 3 warning / 2 suggest；W1 `.session` 已重写、W2 M2-1 `.session` 口径已修正、W3 章节号与 suggest 已修正/回填；R2 单点确认见工件 `artifacts/review-gate/2026-12-26-phase68-archive-review.md`）。本审查未修改被审文件、未 commit / push。

## 6. 归档回扫口径

- **机检面**：`pnpm lint:md:check`、`pnpm governance:check`（含 `check-docs-table-columns`、`check-governance-records`、`check-governance-counts`、`check-archive-index`、`check-archive-sections`、`check-archive-rg-counts`、`check-archive-round-chains`、`check-stage-counts` 无进行中阶段交叉校验、`check-stage-progress` 跳过、`check-planning-numbers`、`docs:check`）与 `git diff --check`。
- **人工面**：`docs/plan/todo.md`（切到「当前无进行中阶段」，移除阶段状态句 / 进度表 / 4 条原子条目表 / 交付摘要）；`docs/plan/roadmap.md`（§1 当前态、Phase 68 行改「完成并归档」、§5 深度归档补 Phase 68、历次压缩补 Phase 68）；`docs/plan/todo-archive.md`（Phase 68 索引行、口径到 Phase 68）；`docs/plan/archive/index.md`（phase-68 文件行与迁移日志）；`docs/plan/recurring.md`（第 73 轮与「上次执行」）；`docs/design/governance/index.md`（本归档记录）。
- **未处理面**：Phase 67 及更早归档块、历史登记 / 交付记录与规划草案保持时点快照不回改；`.session`（gitignored）已同步无进行中阶段 / 归档态；`AGENTS.md` 受保护未改。

## 7. 阶段总结

- **交付**：4 / 4；2 条主线全部闭环；`latest` 维持 `1.9.0`；不发布。
- **质量门**：M1-1 `verify:release` exit 0 与契约测试 4 passed；其余各批文档 / 治理门禁通过；未放宽门禁、未重采基线。
- **Review Gate**：4 条目独立 Pass；归档批次独立复审见 §5 工件。
- **长期任务**：第 73 轮已执行；待执行 0。
- **Wisdom**：活跃 4 条（< 阈值 20），未迁移；`check:distill-archive` 通过。
