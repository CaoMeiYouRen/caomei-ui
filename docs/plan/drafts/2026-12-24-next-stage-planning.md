# 2026-12-24 下一阶段（Phase 68 候选）规划草案：发布窗口、下游收口与体验小项

> **性质**：规划草案（`docs/plan/drafts/`），**尚未获用户授权、未登记、不标进行中**；不写入 `docs/plan/todo.md` 当前阶段、不分配正式阶段编号（文中「Phase 68」仅为候选取代称；若用户批准启动，按当时已有最大编号 + 1 分配）。本轮不改运行代码/依赖/配置、不 push、不发布。
> **基线**：`master @ 86e3d111`（`origin/master` 同步、工作区干净）；`latest = 1.9.0`（2026-12-20 发布）；**当前无进行中阶段**（Phase 67 于 2026-12-22 归档，9 / 9；不发布）；open issue / PR = 0 / 0；`v1.9.0..HEAD` 共 28 个提交未发布。
> **输入**：[2026-12-24 下游反馈第二轮收集](./2026-12-24-downstream-feedback-round2.md)、[Backlog](../backlog.md)、[Roadmap](../roadmap.md)、[Phase 67 归档批次](../../design/governance/2026-12-22-phase67-archive.md)、[2026-12-21 下一阶段规划草案](./2026-12-21-next-stage-planning.md)。
> **规划纪律**：本文件只做候选评估、切片、边界与待裁定项；用户明确确认前不写 `todo.md` 当前阶段、不开始实现、不发布。

## 1. 现状与结论摘要

- **阶段状态**：Phase 67（下游反馈收口、样式契约与移动体验巩固）已完成 4 主线 / 9 原子条目并归档（2026-12-22）；`latest` 维持 `1.9.0`；Phase 67 之后的 5 个维护提交（AGENTS §9.4、eslint-config-cmyr 3.0.0、Vitest 5.1.2、engines/README、domutils 安全 override）与 `todo.yml` 移除均在 `master`，**均未发布**。
- **下游反馈（2026-12-24 只读）**：7 家中 3 家已在 1.9.0（`caomei-auth` / `afdian-linker` / `rss-impact-next`，且 `afdian-linker` T3 暗色+i18n 与 `rss-impact-next` 阶段 2 已完成），3 家仍 1.8.0（`momei` / `dependfix` / `caomei-todo`），1 家仍 1.7.0（`local-super-agent`，无 remote、身份待确认）。**本轮无新增已确认上游缺陷**；新增 1 条低优先观察（`caomei-todo` 侧栏审计：`Drawer` 关闭按钮视觉盒 21.3px，已有 `caomei-hit-target` 扩展，下游 `deferred`）。
- **结论先行**：当前最高价值不是新增 API，而是**把待发布的 Phase 67 修复与文档交付出去（1.9.1 发布窗口）**、**收口仍停在 1.8.0 的下游升级与 workaround 处置**，并顺手完成 **Downstream Compat 第二轮只读确认/扩面** 与少量体验观察项评估。可选 API（N9/N4/N10/N11/N2/N3）目前仍只有单仓证据，建议本阶段只做多仓确认判定表，不直接进入实现。

## 2. 候选池（去重后，承接上轮残余 + 本轮变化）

### 2.1 Backlog 候选与变化

> 评分沿用规划规范 §3.1 双轴（重要 / 紧急，1–5）。本轮未改变既有候选项的裁决语义；仅补充 2026-12-24 复核状态。

| 候选 | 来源 | 2026-12-24 复核/变化 | 重要 / 紧急 | 建议 |
| :--- | :--- | :--- | :-: | :--- |
| N9 可选 API（`selectionKey` / helper） | [2026-12-20 下游反馈汇总](./2026-12-20-downstream-feedback-consolidated.md) | 上一阶段（Phase 67）M2-3 已交付文档 recipe；本轮 `dependfix` 仍 1.8.0、`momei` 未升级，仍无多仓 API 需求；默认按 `rowKey` 父级 remap 可满足 | 3 / 2 | 保留 Backlog；本阶段仅判定表 |
| N4 可选 API（`ProgressSpinner` 任意数值 / CSS 长度 `size`） | [2026-12-20 下游反馈规划](./2026-12-20-downstream-feedback-planning.md) | 文档示例已由 Phase 67 M2-2 交付；仍仅 `afdian-linker` 单仓（6 处 64/128，且可用 CSS 变量覆盖） | 2 / 1 | 保留 Backlog；仅判定 |
| N10 `Dialog` `busy` prop | [2026-12-20 下游反馈汇总](./2026-12-20-downstream-feedback-consolidated.md) | 上一阶段（Phase 67）M2-4 已交付 `submitting` 绑定 recipe；`local-super-agent` 仍以本地 `submitting` + 按钮 disabled/loading 约束，无新增请求方 | 2 / 1 | 保留 Backlog；仅判定 |
| N11 `Toast` `dedupeKey` / `update` API | [2026-12-20 下游反馈汇总](./2026-12-20-downstream-feedback-consolidated.md) | 上一阶段（Phase 67）M2-4 已交付 300ms 本地去重 / ≤900px 定位 recipe；`local-super-agent` 仍为 1.7.0 本地 workaround；无新增请求方 | 2 / 1 | 保留 Backlog；仅判定 |
| N2 `Switch` `loading` | [2026-12-20 下游反馈规划](./2026-12-20-downstream-feedback-planning.md) | 仍仅 `afdian-linker` 1 处（本地 disabled + spinner） | 2 / 1 | 保留 Backlog 观察 |
| N3 `Textarea` / `Input` 计数字样（`showCount`） | [2026-12-20 下游反馈规划](./2026-12-20-downstream-feedback-planning.md) | 仍仅 `afdian-linker` 1 处（本地计数）；a11y 播报策略未定 | 2 / 1 | 保留 Backlog 观察 |
| `Drawer` 关闭按钮视觉盒 21.3px（新观察 K1） | 唯一登记见 [Backlog](../backlog.md) §1.5；观察见 [2026-12-24 下游反馈第二轮](./2026-12-24-downstream-feedback-round2.md) | `caomei-todo` 2026-12-24 侧栏审计记录（已有 `caomei-hit-target` 不可见扩展；下游 `deferred`，非回归）；**触发条件 = 严格视觉盒审计或第二家下游反馈**，默认维持升级时复核 | 2 / 1 | 新候选，延后；仅 N5 解除条件时作可选评估项 |
| Downstream Compat 第二轮扩面：`rss-impact-next` / `afdian-linker`（新） | 唯一登记见 [Backlog](../backlog.md) §1.8；背景见 [2026-12-24 下游反馈第二轮](./2026-12-24-downstream-feedback-round2.md) | 两者均公开仓库（`isPrivate=false`、默认 `master`）、均已消费 `1.9.0`；尚未做只读条件确认与矩阵登记；`afdian-linker` 有 `test:visual` / e2e、`rss-impact-next` 有 `test:e2e` / `test:a11y` / 阶段 2 视觉，须按能力矩阵确认可运行项 | 3 / 2 | 新候选；先只读确认能力与阻塞，再按结果条件接入（需用户裁定） |
| `Select` / `DatePicker` 面板 `visualViewport` 重定位（D2） | [2026-12-20 Phase 66 M4 记录](../../design/governance/2026-12-20-phase66-m4-mobile.md) | 2026-12-21 D2 裁定维持条件触发；本轮无真机/页面级新证据 | 2 / 2 | 保留 Backlog 条件项，不纳入推荐方案 |
| 真机验收（iOS `dvh` / 触摸惯性 / OTP 等） | Phase 42 M2 仅模拟 | 仍无设备/真机反馈；`caomei-todo` B03 仍待决策 | 3 / 2 | 保留条件项 |
| `local-super-agent` 下游身份与 1.8/1.9 升级评估 | [2026-12-24 下游反馈第二轮](./2026-12-24-downstream-feedback-round2.md) | 仍 1.7.0、无 remote；workarounds 未迁；身份待确认 | 2 / 1 | 只读确认（可并入下游联动切片） |
| 其余在册候选（`DatePicker` `disabledDates`、RTL、浮层自动层号回收 / 全局档位预算、第三方 wrapper 渲染样式通用冒烟、`semantic-release` 26 beta 转正、TS 7、桌面紧凑密度、`aria-busy` 统一、分组虚拟列表动态测量、Image 预览交互态基线、`CommandMenu` 等） | [Backlog](../backlog.md) §1.1 / §1.4 / §1.5 / §1.6 / §1.11 | 本轮无新触发证据；维持原评分与条件 | 维持 | 不纳入本阶段 |

### 2.2 阶段级流程项（非 Backlog 候选）

| 项 | 说明 | 依据 |
| :--- | :--- | :--- |
| **1.9.1 发布窗口** | 将 `v1.9.0..HEAD` 的 28 个未发布提交（N7 / N13 修复、N8/N14/N9/N10/N11/N4 文档 recipe、`eslint-config-cmyr` / Vitest / `engines` / domutils / `todo.yml` / AGENTS §9.4）作为 patch 发布；发布须用户明确授权，Release workflow 仅 `workflow_dispatch` | 发布指南 §1；`docs/plan/roadmap.md` §1；本仓 `latest = 1.9.0` |
| **发布后 Downstream Compat 实测** | `caomei-todo` 在 Phase 67 M3-1 已登记但因 Phase 67 不发布**从未真实运行**；1.9.1 发布或显式 `workflow_dispatch` 后核验四家矩阵（`dependfix` / `caomei-auth` / `momei` / `caomei-todo`） | `.github/workflows/downstream-compat.yml`；Phase 67 M3-1 记录 |
| **发布前周回归/审计核对** | 最新周回归为 2026-12-20（`0370053e`，早于未发布改动）；`nextAudit` 为 2026-12-25；按发布指南需在待发布 HEAD 上确认周回归与审计门禁 | `docs/design/governance/audit-state.json`；发布指南 §1 / §10.1 |

## 3. 下一阶段方案对比

| 方案 | 主线与范围 | 预估工作量 | 优点 | 风险 / 不足 | 结论 |
| :--- | :--- | :-: | :--- | :--- | :--- |
| **方案 A（最小发布收口）** | 仅 1.9.1 发布窗口 + 发布后 Compat 核验；下游只读回收 momei / dependfix / caomei-todo 升级状态 | 1 主线 / 2–3 原子；约 2–3 人日（不含用户等待与发布时间） | 最快把 Phase 67 修复交付下游、验证 `caomei-todo` 首次 Compat；风险低 | 下游兼容扩面、升级收尾与观察项不推进；规划收口不完整 | 可接受的最小备选 |
| **方案 B（推荐：发布窗口 + 下游兼容与体验小项收口）** | **M1** 1.9.1 发布窗口与发布后核验；**M2** 下游联动第二轮（`rss-impact-next` / `afdian-linker` Compat 只读确认与条件登记、`caomei-todo` 首跑确认、1.9.1 下游升级反馈回收、`local-super-agent` 身份/升级只读确认）；**M3** 可选 API 多仓判定表 + `Drawer` 视觉盒条件评估（未触发条件时不计入固定原子） | 3 主线 / **7 固定原子 + 2 可选**（M2-4 可选、M3-1 条件项）；固定约 4–7 人日，含可选约 5–8 人日（不含等用户/发布时间） | 一次收齐「发布交付 + 下游升级 + Compat 扩面 + 判定表」；不新增 API，风险低；与 Phase 67 实际状态衔接 | 发布窗口依赖用户授权与周回归/审计在 HEAD 的复核；Compat 新条目首次 run 可能暴露下游自身漂移（需按 revision 归因）；`Drawer` 条件项价值有限、默认不触发 | **推荐**；先做 M1，再 M2/M3 |
| **方案 C（能力扩展）** | 方案 B + N10 `Dialog busy` / N11 `Toast dedupeKey/update` / N9 `selectionKey` / N4 `ProgressSpinner size` API / N2 / N3 + D2 面板 `visualViewport` | 5 主线 / 12–15 原子；约 10–18 人日 | 一次补齐多处可选 API 缺口 | 当前仅单仓/单次反馈证据，API 面与设计成本高；可能被用户视为过早承诺；与「先交付、后加 API」的 D3 口径相反 | 不推荐本轮直接启动；建议先做判定表再按用户裁定另立项 |
| **方案 D（仅授权发布，不登记阶段）** | 不登记新阶段，只授权 1.9.1 发布并监控 CI | 0 新开发；约 0.5–1 人日 | 零范围风险 | 下游升级收尾、Compat 扩面与观察项均无载体；下次再补重开成本 | 仅适合用户暂不排期的场景 |

**推荐**：**方案 B**。理由是：本轮只读回收未发现新增上游缺陷，而 `master` 已累积 28 个未发布提交（含 Phase 67 的 N7/N13 用户可见修复与 1.9 文档契约）；先把 1.9.1 发布出去并在真实下游验证 `caomei-todo` Compat，再以只读方式扩面 `rss-impact-next` / `afdian-linker`、回收 momei / dependfix / caomei-todo 的 1.9 升级结果，最后以极小成本处理 Drawer 观察项与可选 API 判定，能在不扩大 API 面的前提下闭合本轮的反馈循环。

## 4. 推荐方案 B 切片（需用户批准后才登记）

> 单条 ≤10 文件 / ≤800 行新增；每个实现类切片独立中文 Conventional Commit 与独立 Review Gate；发布类切片须用户单独授权；下游动作全部只读。

### M1 1.9.1 发布窗口与发布后核验（3 条）

| 切片 | 范围 | 验收标准 | 依赖 / 风险 | 估算 |
| :--- | :--- | :--- | :--- | :-: |
| M1-1 1.9.1 发布前核对与说明 | 核对待发布 28 提交（修复 / 文档 / 工具链 / 兼容矩阵）；撰写 `docs/release-notes/1.9.1.md` 并在 `docs/release-notes/index.md` 补版本条目（含 N7 `DataTable.setPageSize`、N13 Button reduced-motion、文档 recipe 入口、`engines` `^22.13.0 \|\| >=24` 收紧、Vitest/domutils、Compat 新增 `caomei-todo` 与 `todo.yml` 移除）；按发布指南 §10.1 判断升级注意篇幅：仅 `engines` 收紧等简短说明写入 `1.9.1.md`（不单独新增 `1.9.1-upgrade.md`），若发布前发现需完整迁移步骤再补 `1.9.1-upgrade.md`；核对 `verify:release`、安全告警、`check:audit-gate`、周回归（HEAD）与 `docs:check` | 发布说明列清消费方可见变化与非破坏性口径；`verify:release` exit 0；周回归在待发布 HEAD 有成功记录（或按发布指南明确等待/重跑）；无未登记 `!`/breaking 提交 | 依赖用户授权发布与周回归 HEAD；`engines` 范围收紧需在升级注意说明「不低于 ESLint 10 / Vitest 5 下限」；1.9.0 后的 `fix` 只有 patch 级别 | 1–2 人日 |
| M1-2 1.9.1 发布执行 | 用户明确授权后通过 `workflow_dispatch` 触发 Release（semantic-release 自动版本 / CHANGELOG / npm publish / GitHub Release / tag / 下游 Compat dispatch）；核对版本号、npm `latest`、GitHub Release 与 tag 一致 | 发布记录落 `docs/design/governance/` + 索引；`npm view caomei-ui dist-tags`、GitHub Release、tag 一致；无手工 `npm publish` | 发布须用户逐次授权；`npm` 传播延迟约 2–3 分钟，按发布流程轮询；不自动合并/关闭 PR；若失败回滚/记录 | 0.5–1 人日 |
| M1-3 发布后校验与下游兼容矩阵复核 | 发布后核验 4 家矩阵（`dependfix` / `caomei-auth` / `momei` / `caomei-todo`），重点确认 `caomei-todo` **首次真实 run**（仅 `typecheck` + `build`，关键流/视觉仍按未覆盖登记）；发布后校验（`node scripts/release/verify-publish.mjs --version=1.9.1`，及发布指南发布后 checklist）与下游 revision 归因 | 四家 run 结果记录；`caomei-todo` 首次真实运行结果成功或按 revision 归因，不把失败静默当通过；未覆盖项继续如实登记 | 依赖 M1-2 完成与 npm 传播；`caomei-todo` 可能因下游命令漂移失败 → 记录归因不改下游 | 0.5–1 人日 |

### M2 下游联动第二轮（3–4 条）

| 切片 | 范围 | 验收标准 | 依赖 / 风险 | 估算 |
| :--- | :--- | :--- | :--- | :-: |
| M2-1 Downstream Compat 扩面只读确认（`rss-impact-next` / `afdian-linker`） | 只读确认两者公开可检入、默认分支、包管理器/Node、`typecheck` / `build` 命令及关键流/视觉能力（`afdian-linker` 有 `test:visual` / e2e，`rss-impact-next` 有 `test:e2e` / `test:a11y` / 阶段 2 视觉）；**按能力矩阵处理**：可在本工作流运行的关键流 / 视觉接入 `critical-command` / `visual-command`，确有环境阻塞则像 `caomei-todo` 一样逐条写明具体阻塞（浏览器 / 字体 / 数据夹具 / 凭据等）与风险并登记未覆盖；满足条件则登记矩阵并同步 `downstream-compat.yml` 头注释、发布指南 §10 中英、`downstream-compat-matrix` 契约测试；不满足只记录结论 | 若接入：最低 `typecheck` + `build` 必接，关键流 / 视觉按实际能力接入或按上述口径登记未覆盖 + 风险；不修改下游、不触发真实 run；契约测试通过；若任一不满足，结论落记录不改矩阵 | 依赖用户裁定是否扩面；外部仓库可能变化；新增条目真实 run 留至下次发布 / dispatch | 0.5–1 人日 |
| M2-2 1.9.1 下游升级反馈回收与 Backlog/草案同步 | 只读回收 7 家最新 HEAD / 版本 / 升级状态 / workaround 残留（`momei` / `dependfix` / `caomei-todo` 是否升级 1.9；`local-super-agent` 是否启动评估）；更新 `docs/plan/backlog.md` §1.8 与 `docs/plan/drafts/2026-12-24-downstream-feedback-round2.md` 为最新快照；不改下游 | 版本/提交/日期/证据可追溯；不把未升级写成已解决；不修改下游仓库 | 只读；依赖各仓最新状态，须记录时点；不改 Backlog 裁决语义 | 0.5–1 人日 |
| M2-3 `local-super-agent` 下游身份与 1.8/1.9 升级评估（只读） | 确认其是否正式下游 / 是否具备 remote / 升级到 1.8/1.9 的阻碍（Toast / Dialog workaround 可迁移至 Phase 67 recipe）；只读输出结论，不写下游 | 结论落反馈回收记录或独立治理记录（若需要）；若身份未确认则明确维持 Backlog §1.8 观察 | 无 remote；身份需用户确认；不修改下游 | 0.25–0.5 人日 |
| M2-4（可选）下游候选池同步 | 若 `momei` 阶段选定候选 H 或 `caomei-todo` / `dependfix` 启动 1.9 升级，只读回收其进入/完成状态并同步本轮快照与 Backlog §1.8 | 状态与证据一致；不虚报升级完成 | 依赖下游阶段决定 | 0.25 人日 |

### M3 体验观察项与可选 API 判定（2 条）

| 切片 | 范围 | 验收标准 | 依赖 / 风险 | 估算 |
| :--- | :--- | :--- | :--- | :-: |
| M3-1（**条件项，不计入固定原子**）`Drawer` 关闭按钮视觉盒评估与最小修复 | 仅在用户裁定解除 Backlog §1.5 触发条件时纳入（当前仅 `caomei-todo` 单仓、下游 `deferred`，触发条件「严格视觉盒审计或第二家下游反馈」未命中）：复核关闭按钮实际命中区是否 ≥24px（`caomei-hit-target` 不可见扩展）与视觉盒 21.3px 的来源；若确认需要，最小调整视觉盒/样式（不改其他组件、不扩大 44px 默认控件），补 E2E / 视觉基线归因与文档；否则维持「命中区已 ≥24，视觉盒 21.3px 为既定形态」记录 | 实测命中区与视觉盒数据；若改：不回归触摸密度 / 24px 命中区 / 视觉基线（逐张归因）；若不起：结论写入 Backlog/反馈记录；仅 Chromium 证据，真机仍另列 | 低风险；需先测 `getBoundingClientRect` / `elementFromPoint` / 现有 hit-target 契约；若改 CSS 需检查视觉基线与样式钩子 | 0.5–1 人日（条件） |
| M3-2 可选 API 多仓确认判定表 | 基于 2026-12-24 与升级后的下游状态，对 N9 / N4 / N10 / N11 / N2 / N3 逐项汇总：现有 workaround、升级后可收敛点、是否 ≥2 家下游或用户明确需求、最小 API 设计与风险；输出「升（进入后续阶段）/ 留 Backlog / 弃」判定表并交用户裁定；不改公共 API | 每项有来源/证据与唯一结论；未获裁定的 API 不实现；与 Backlog 同步，不预写案例 | 只读、文档；避免把单仓证据写成多仓需求 | 0.5 人日 |

**合计（推荐方案 B）**：3 主线 / **7 固定原子 + 2 可选**——固定 = M1-1~3（3）+ M2-1~3（3）+ M3-2（1）；可选 = M2-4（可选同步）、M3-1（条件项，默认不触发）。固定约 **4–7 人日**，含可选项约 **5–8 人日**（不含用户发布授权、等周回归、下游自身升级时间）。

## 5. 不纳入 / 明确边界

- **不纳入**：D2 面板 `visualViewport` 重定位（维持条件触发，除非用户另授权）；真机验收（等待设备/外部条件）；RTL；`DatePicker` 禁用日期；N2/N3/N4/N9/N10/N11 的新增实现（本轮仅判定表）；TS 7 / `semantic-release` beta 等既有工具链暂缓项；其他 P2/P3 系统升级。
- **发布边界**：本阶段规划包含 1.9.1 发布窗口作为候选，但**发布须用户单独、明确授权**；未授权前只做发布前准备（说明/核对），不 push release、不手动触发 `workflow_dispatch`、不合并/关闭 PR 或 issue。
- **下游边界**：只读；不修改下游仓库、不开 issue/PR、不代改下游。
- **质量门**：代码/配置变更按 `verify:release`（或受影响最小值）；文档按 `lint:md:check`、`docs:check`、`docs:build`；UI/移动变更走真实浏览器验证；每个切片独立 Review Gate Pass；`V` 阶段在无 UI 影响时注明跳过。
- **未覆盖**：周回归在 HEAD 的复核、`nextAudit`（2026-12-25）与发布前审计门禁须在发布窗口前完成；Compat 新条目首次真实 run 存在下游漂移风险；`Drawer` 观察项仅 `caomei-todo` 单仓证据。

## 6. 待用户裁定项（确认后才登记阶段 / 执行）

> 依规划规范 §3.10，关键提问收敛为 5 项（N1–N5）；发布说明写法按发布指南默认落定，不再单独提问。

| 编号 | 问题 | 推荐 | 备选 |
| :--- | :--- | :--- | :--- |
| N1 | 下一阶段是否立项、采用哪个方案与容量？ | **方案 B（发布窗口 + 下游兼容与体验小项收口）**，3 主线 / 7 固定原子 + 2 可选（固定约 4–7 人日，含可选约 5–8 人日） | A（仅发布收口）/ C（含可选 API 实现）/ D（仅授权发布、不登记阶段） |
| N2 | 是否授权 **1.9.1** 发布窗口？何时发布？ | 在 M1-1 发布前核对（含周回归在 HEAD 复核、审计门禁）通过后由用户指定窗口授权 `workflow_dispatch` 发布 | 暂不发布，仅保留发布前说明；或延后窗口 |
| N3 | Downstream Compat 是否扩面到 `rss-impact-next` / `afdian-linker`？是否允许对 `caomei-todo` 做一次 `workflow_dispatch` 首跑验证？ | 先只读确认能力与阻塞，再按能力矩阵条件接入（最低 `typecheck` + `build`，可运行的关键流 / 视觉接入，阻塞项逐条登记未覆盖 + 风险）；`caomei-todo` 首跑随 1.9.1 发布自动触发或单独 dispatch | 维持四家矩阵；不 dispatch，只等发布触发 |
| N4 | 可选 API（N9 / N4 / N10 / N11 / N2 / N3）与 D2 面板 `visualViewport` 本阶段处理方式？ | 可选 API 仅做 M3-2 判定表；D2 维持条件项（不纳入） | 挑选部分 API 进入实现（需另列 API 设计与验收） / D2 纳入实现 |
| N5 | 是否解除 `Drawer` 关闭按钮视觉盒观察项（Backlog §1.5）的触发条件并作 M3-1 条件评估？ | 默认维持条件项与升级时复核（不占固定原子、不单独评估） | 解除触发条件并纳入条件小切片评估（0.5–1 人日），按实测决定最小修复或记录不修 |

**默认落定（不单独提问）**：1.9.1 发布说明写入 `engines.node` `^22.13.0 \|\| >=24` 收紧、`todo.yml` 移除、`domutils` override、Vitest / `eslint-config-cmyr` 升级与 N7/N13 修复，历史发布说明不回改（发布指南 §10.1）；`docs/release-notes/index.md` 同步补条目，简短升级注意写入 `1.9.1.md`。

## 7. 风险与回滚

- **发布风险**：`v1.9.0..HEAD` 28 个提交中只有 `fix`（N7/N13）与文档/工具链，无 `feat` / breaking，按 semantic-release 为 patch；但 `engines` 收紧 `>=22 → ^22.13.0 || >=24` 属消费方可见元数据变化，必须写入升级注意并确认不会阻断 Node 22.13- / 23 的既有消费方（引擎范围加严可能触发部分包管理器的 engine 检查；需按发布说明提前告知）。最新周回归早于未发布提交，发布前须在 HEAD 复核。
- **Compat 扩面风险**：新条目 `rss-impact-next` / `afdian-linker` 在首次真实 run 中可能受下游自身改动影响（`downstream-compat` 记录 revision 归因）；如遇失败先按 revision 判定是否下游漂移，不直接归因上游。
- **下游状态漂移**：`momei` 候选 H、`caomei-todo` / `dependfix` 1.9 升级与 `local-super-agent` 身份都将变化；每次回收须记录日期与 SHA，不把未升级/未提交当作已验收。
- **观察项风险**：`Drawer` 21.3px 视觉盒是已有 `caomei-hit-target` 的形态，改动可能影响视觉基线与既有抽屉高度；若改必须逐张归因并按切片回滚。
- **回滚**：每个切片独立提交；M1-1 / M1-2 以 release 流程记录与回滚条款为准（不重写已发布 tag，问题按发布指南回退/deprecate）；M2 / M3 为文档或小修，可独立 revert。
- **非目标**：不自动立项、不预分配阶段编号、不新增运行时依赖、不自动化发布、不把本草案当作实现授权。

## 8. 证据与边界

- 只读依据：`docs/plan/drafts/2026-12-24-downstream-feedback-round2.md`、`docs/design/governance/2026-12-22-phase67-archive.md`、`docs/design/governance/2026-12-21-phase67-registration.md`、`docs/design/governance/2026-12-21-phase67-m3-2-downstream-1.9.0-feedback.md`、`docs/plan/backlog.md`、`docs/plan/roadmap.md`、`docs/design/governance/audit-state.json`，以及各下游仓库只读 `git log` / `package.json` / `pnpm-lock.yaml` / 规划审计记录。
- 工作量估算为规划级（业余时间口径），实施前按登记与用户裁定复核；本草案未运行任何测试/构建，也不改运行代码、依赖或发布配置。
