# Phase 69 归档批次（下游 1.9.1 联动与 Compat 能力评估）

- **时间**：2026-12-30 登记并完成归档
- **授权**：用户 2026-12-30 选择下一阶段**方案 A（5 固定原子 + 1 可选条件项）**；同日明确指示「要归档的就归档，已经归档了就推送并接 CI，且不要中途停下」。本阶段全部为只读回收 / 评估 / 文档记录，未改运行时代码、依赖、公共 API、组件、样式、下游仓库、Backlog 裁决或 `AGENTS.md`；不发布、不预排 `1.9.2`
- **登记**：[Phase 69 登记批次](./2026-12-30-phase69-registration.md)（提交 `007b6819`）
- **交付**：评估与核查记录共 6 份 + `todo.md` / `roadmap.md` / `governance/index.md` 回填（提交 `e16563a5`）
- **归档**：`docs/plan/archive/todo-archive-phases-69.md`；同步 `docs/plan/todo-archive.md`、`docs/plan/archive/index.md`、`docs/plan/roadmap.md`、`docs/plan/todo.md`、`docs/plan/recurring.md`、`docs/plan/backlog.md` 与治理索引
- **发布**：**本阶段不发布**；`latest` 维持 `1.9.1`（2026-12-26 发布）
- **范围口径**：**2 条主线 / 5 条固定原子**（构成对账 4 + 1 = 5）；另 1 个可选条件项（M2-2）经评估条件不满足、未激活；顺带核查不计入原子

## 1. 交付总览

| 主线 | 固定原子 | 交付 | 交付提交 | Review Gate |
| :--- | :-: | :-: | :--- | :--- |
| M1 下游 1.9.1 联动与反馈回收 | 4 | 4 / 4 | `e16563a5` | 登记 R1 Pass → R2 Pass；评估 R1 Pass → R2 单点确认 Pass（1 条非阻断 suggest） |
| M2 Compat 关键流 / 视觉能力评估 | 1 | 1 / 1 | `e16563a5` | 同上（评估批次覆盖） |
| **合计** | **5** | **5 / 5** | `e16563a5` | 全部固定原子终态 Pass |

- 登记提交 `007b6819 docs(planning): 登记 Phase 69 下游 1.9.1 联动与 Compat 能力评估`；交付提交 `e16563a5 docs(governance): 完成 Phase 69 方案 A 评估与核查记录`；归档提交为本地 `docs(planning): 归档 Phase 69 ...`（SHA 见任务回执 / `git log`）。
- **编号映射（规划草案提名期 → 登记后）**：7 家反馈 `M1-1 → M1-1`；Compat 首跑复盘 `M1-4 → M1-2`；`local-super-agent` 边界 `M1-2 → M1-3`；可选 API 复核 `M1-3 → M1-4`；`M2-1` / `M2-2` 不变（同时见登记记录 §2 与规划评估 §4）。
- 交付提交均通过 husky / commitlint / lint-staged；未使用 `--no-verify` / force。

## 2. 逐主线交付与证据

### M1 下游 1.9.1 联动与反馈回收（4 条，全部交付）

- **M1-1** 7 家下游 1.9.1 使用反馈与 workaround 回收（`e16563a5`）：2026-12-30 19:09 +08 只读快照 7 家 package / lockfile 均已在 1.9.1，无新增阻塞上游缺陷；`caomei-auth` 移除冗余 `--caomei-multi-select-max-width`，`dependfix` 移除 reduced-motion 脉冲覆盖，`local-super-agent` 迁移 Toast ≤900px 定位与 4 Dialog 提交态 recipe；`caomei-auth` UI-OBS-01 记录为非阻断下游 Backlog warning；各仓残余与移动目标说明见记录。记录：[M1-1](./2026-12-30-phase69-m1-1-downstream-feedback.md)（RG Pass）。
- **M1-2** Downstream Compat 1.9.1 首跑复盘（`e16563a5`）：run `51958375593`（`workflow_dispatch`，head `e21a866a`，2026-12-26T14:03:41Z–14:09:44Z）6 仓库全部 success（含新增三仓首次真实 run）；最低 `typecheck` + `build` 6 / 6 覆盖，关键流 / 视觉仅 `momei` 覆盖；`caomei-auth` / `dependfix` / `caomei-todo` / `rss-impact-next` / `afdian-linker` 未覆盖原因与风险维持登记。记录：[M1-2](./2026-12-30-phase69-m1-2-compat-review.md)（RG Pass）。
- **M1-3** `local-super-agent` 边界 / 身份 / remote 观察（`e16563a5`）：只读确认 HEAD `ab3c3c8`、`^1.9.1`、**无 git remote**、正式下游身份未确认；1.9.1 升级后 Toast 窄屏定位与 4 个 Dialog 提交态 recipe 已迁移，Toast 300ms 去重（N11）与本地 `submitting`（N10）保留；维持观察、不纳入 Compat；结论与残余见记录。记录：[M1-3](./2026-12-30-phase69-m1-3-local-super-agent.md)（RG Pass）。
- **M1-4** 可选 API 六项复核（`e16563a5`）：N9（4 家受控 selection / 2 家本地 id 重映射）、N4（3 家使用 CSS 变量）、N10 / N11 / N2 / N3（各仅 1 家既有绕行）在 1.9.1 后仍 0 项达到 ≥2 家明确 API 请求；六项全部维持 Backlog、不实现 API，未改 Backlog 裁决与公共 API。记录：[M1-4](./2026-12-30-phase69-m1-4-optional-api.md)（RG Pass）。

### M2 Compat 关键流与视觉能力评估（1 条，全部交付）

- **M2-1** Compat 关键流 / 视觉能力评估与条件结论（`e16563a5`）：逐仓评估 `caomei-todo`（Chromium + `fonts-noto-cjk` + SQLite 夹具 + build / preview；30 分钟预算不足）、`rss-impact-next`（37 测试 × 3 视口、build + 启服务 + SQLite / RSS fixture、无独立像素 `test:visual`）、`afdian-linker`（`test:visual` 需 Chromium + 固定字体 + 4 矩阵调用、无浏览器关键流）等；`caomei-auth` / `dependfix` 缺脚本，`local-super-agent` 无 remote。结论：低风险可验证条件不满足，**M2-2 不激活**；未修改 `.github/workflows/downstream-compat.yml`、`test/contracts/downstream-compat-matrix.test.ts`、发布指南 §10 中英，未触发真实 run。记录：[M2-1](./2026-12-30-phase69-m2-1-compat-capability-assessment.md)（RG Pass）。
- **顺带核查（不计入固定原子）**：1.9.1 后 3 个未发布依赖 override 提交 `f394aa6b`（node-forge `^1.5.0`）、`a408a9ec`（tar `^8.2.2`，#159）、`695d0a16`（minimatch `^11.0.25`，#160）；`Dependabot Updates` run `52677151156` failure 日志为 `security_update_not_possible`（minimatch 11.0.13 < 11.0.25），早于修复提交 `695d0a16`；当前 open 告警 0 / 0、`pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` 无已知漏洞；记录 `2027-01-01` 月度 deep UI 审计 + 安全基线复核安排（未提前执行、未改 `audit-state.json`）。记录：[顺带核查](./2026-12-30-phase69-deps-and-audit-check.md)。

## 3. 未覆盖边界与遗留

- **发布**：本阶段不发布、不预排 `1.9.2`、未打 tag；`latest` 维持 `1.9.1`；推送与推送后 CI 结果按用户 2026-12-30 授权执行，结果记录于任务回执。
- **M2-2**：可选条件实施未激活；未来仅在低风险可验证条件满足且用户单独授权 workflow 修改与真实 `workflow_dispatch` 时再评估。
- **未授权项**：可选 API 六项、`Drawer` 视觉盒、D2、真机、RTL、`DatePicker` 禁用日期、Rating 其他形态、长尾 / `CommandMenu` 等未启动。
- **下游快照**：记录为 2026-12-30 19:09 +08 只读时点（下游此后继续移动）；`local-super-agent` 无 remote 未纳入 Compat；`caomei-auth` UI-OBS-01 为下游 Backlog 非阻断观察。
- **代码 / UI**：无运行时 / 样式 / 依赖 / 公共 API 改动，未执行 ui-validator 真实浏览器验证（文档与治理记录批次）；未读 / 写真实 secret / `.env`；`AGENTS.md` 未改。

## 4. 质量门与长期任务 / Wisdom

- **交付批次质量门**：登记批次 `lint-md`、`docs:check`、`governance:check`、`check-docs-table-columns`、`check-governance-records`、`check-stage-counts`、`check-stage-progress`、`check-planning-numbers`、`git diff --cached --check`、`check-staging-hygiene` 通过；评估批次同样通过并追加 `verify:static`（exit 0）与 `downstream-compat-matrix` 契约测试（4 passed）；`pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` 无已知漏洞。
- **归档批次质量门**：`lint-md`、`docs:check`、`governance:check`（含 `check-archive-index` / `check-archive-sections` / `check-archive-rg-counts` / `check-archive-round-chains` / `check-stage-counts` / `check-stage-progress` / `check-planning-numbers` / `check-governance-records`）、`git diff --cached --check`、`check-staging-hygiene` 与归档批次 Review Gate 均通过。
- **第 74 轮长期任务门槛复核（2026-12-30，Phase 69 收口触发）**：已写入 [长期任务 §3](../../plan/recurring.md) 第 74 轮。代码复用：`useLabelAttrs` 23 / `labelAttrs` 17（`.vue` 口径）/ 模板级 `:aria-label="label"` 3（`.vue` 口径）/ 继承契约 15 / 含内联同名字段 68（沿用第 73 轮未重取）/ `useFocusControl` 4（`.vue` 口径）/ `useAttrs()` 20；样式重复：`color-mix(in srgb, var(--caomei-color-text) 8%` 2 文件、`field-shell` 消费方 4；待执行批次 0；条件触发维持。
- **Session Wisdom**：`pnpm distill:wisdom --check` → `WISDOM_OK: 4 active entries (threshold 20)`；`pnpm check:distill-archive` → `WISDOM_ARCHIVE_OK: 18 archive sections reconciled`；未达阈值，未迁移 / 删除活跃条目。

## 5. Review Gate

- 登记批次：R1 Pass（0 blocker / 4 warning / 2 suggest；warning 与 suggest 已修正）→ R2 Pass（0 blocker / 0 warning / 0 suggest）；工件 `artifacts/review-gate/2026-12-30-phase69-registration-review.md`。
- 评估批次：R1 Pass（0 blocker / 2 warning / 4 suggest；warning 与主要 suggest 已修正）→ R2 单点确认 Pass（0 blocker / 0 warning / 1 suggest：M1-4 `checkout.vue:108` 行号非阻断偏移，已记录可后续随文档修正）；工件 `artifacts/review-gate/2026-12-30-phase69-evaluation-review.md`。
- 归档批次独立 Review Gate：工件 `artifacts/review-gate/2026-12-30-phase69-archive-review.md`（结论以工件为准）。审查未修改被审文件、未 commit / push。

## 6. 归档回扫口径

- **机检面**：`pnpm lint:md:check`、`pnpm governance:check`（含归档索引 / 必填小节 / RG 计数 / 阶段 / 规划编号 / 治理记录 / 表格列数等）、`pnpm docs:check`、`git diff --cached --check`、`check-staging-hygiene`。
- **人工面**：`docs/plan/todo.md`（切到「当前无进行中阶段」，移除进度表 / 原子条目表 / 阶段交付段）；`docs/plan/roadmap.md`（§1 当前态、Phase 69 行改「完成并归档」、§5 深度归档补 Phase 69、历次压缩补 Phase 69）；`docs/plan/todo-archive.md`（Phase 69 索引行、口径到 Phase 69）；`docs/plan/archive/index.md`（`phase-69.md` 文件行与迁移日志）；`docs/plan/recurring.md`（第 74 轮与「上次执行」）；`docs/plan/backlog.md`（§1.8 六行同步 2026-12-30 快照 + §1.1 可选 API 复核说明，不改变「延后」裁决）；`docs/design/governance/index.md`（本归档记录）。
- **未处理面**：Phase 68 及更早归档块、历史登记 / 交付记录与规划草案保持时点快照不回改；`.session` 同步归档态；`AGENTS.md` 受保护未改。

## 7. 阶段总结

- **交付**：5 / 5 固定原子；2 条主线全部闭环；可选 M2-2 条件不满足未激活；顺带核查已落档；`latest` 维持 `1.9.1`；不发布。
- **质量门**：上述文档 / 治理 / 静态门禁与归档批次 Review Gate 均通过；未放宽门禁、未改代码 / 依赖。
- **Review Gate**：登记、评估、归档批次均 Pass（归档批次工件见 §5）。
- **长期任务**：第 74 轮已执行；待执行 0。
- **Wisdom**：活跃 4 条（< 阈值 20），未迁移；`check:distill-archive` 通过。
- **后续**：Phase 69 归档后当前无进行中阶段；M2-2 激活、`1.9.2` 发布与下一阶段登记均待用户另行授权；`2027-01-01` 月度 deep 审计按长期任务执行。
