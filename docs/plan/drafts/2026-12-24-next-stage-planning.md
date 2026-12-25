# 2026-12-24 下一阶段（待裁定）规划草案：下游兼容扩面与可选 API 判定

> **性质**：规划草案（`docs/plan/drafts/`），保留规划期基线与方案对比。**2026-12-25 后续**：用户通过收件箱决策卡（`dig_963799ec` / `dec_80c0f3fd`）选择**「方案 B + 两仓最低面扩面（推荐）」**，已按登记批次登记为 Phase 68（见 [Phase 68 登记批次](../../design/governance/2026-12-25-phase68-registration.md) 与 [2026-12-25 方案 B 预评估](./2026-12-25-round2-plan-b-preassessment.md)）；本文不再作为当前待裁定载体。初稿边界：未登记、不预分配编号、不改运行代码/依赖/配置、不发布。
> **基线**：`master @ 86e3d111`（`origin/master` 同步、工作区干净）；`latest = 1.9.0`（2026-12-20 发布）；**当前无进行中阶段**（Phase 67 于 2026-12-22 归档，9 / 9；不发布）；open issue / PR = 0 / 0；`v1.9.0..HEAD` 共 28 个提交未发布。
> **输入**：[2026-12-24 下游反馈第二轮收集](./2026-12-24-downstream-feedback-round2.md)、[Backlog](../backlog.md)、[Roadmap](../roadmap.md)、[Phase 67 归档批次](../../design/governance/2026-12-22-phase67-archive.md)、[2026-12-21 下一阶段规划草案](./2026-12-21-next-stage-planning.md)。
> **预评估输入（2026-12-25）**：[方案 B 预评估（Compat 扩面、下游状态、可选 API 判定与 N4 Drawer）](./2026-12-25-round2-plan-b-preassessment.md)（N1–N4 仍未裁定）。
> **规划纪律**：本文件只做候选评估、切片、边界与待裁定项；用户明确确认前不写 `todo.md` 当前阶段、不开始实现。**发布不在本草案规划范围**：按[发布指南 §1](../../guide/release.md) 非窗口日默认不考虑、不提议、不预排发布动作，发布由用户另行特别授权且满足发布窗口日与 ≥5 天最小间隔后再单独评估。

## 1. 现状与结论摘要

- **阶段状态**：Phase 67（下游反馈收口、样式契约与移动体验巩固）已完成 4 主线 / 9 原子条目并归档（2026-12-22）；`latest` 维持 `1.9.0`；Phase 67 之后的 6 个维护提交（AGENTS §9.4、eslint-config-cmyr 3.0.0、Vitest 5.1.2、engines/README、domutils 安全 override、`todo.yml` 移除）均在 `master`，**均未发布**。
- **下游反馈（2026-12-24 只读）**：7 家中 3 家已在 1.9.0（`caomei-auth` / `afdian-linker` / `rss-impact-next`，且 `afdian-linker` T3 暗色+i18n 与 `rss-impact-next` 阶段 2 已完成），3 家仍 1.8.0（`momei` / `dependfix` / `caomei-todo`），1 家仍 1.7.0（`local-super-agent`，无 remote、身份待确认）。**本轮无新增已确认上游缺陷**；新增 1 条低优先观察（`caomei-todo` 侧栏审计：`Drawer` 关闭按钮视觉盒 21.3px，已有 `caomei-hit-target` 扩展，下游 `deferred`）。
- **结论先行**：本轮不规划发布；无新增已确认上游缺陷，可选 API（N9/N4/N10/N11/N2/N3）目前仍只有单仓证据。下一阶段值得做的非发布工作是：**下游联动与 Downstream Compat 第二轮只读确认/条件扩面**、**继续回收 1.8.0 下游（`momei` / `dependfix` / `caomei-todo`）升级与 workaround 状态**、以及**可选 API 多仓判定表**；`Drawer` 视觉盒观察维持条件项（默认不触发）。
- **发布事项（不预排）**：Phase 67 修复（N7/N13）、文档 recipe 与工具链提交仍在 `master` 未发布；待用户另行特别授权、且满足发布窗口日与 ≥5 天最小间隔后，再按发布指南核对周回归（当前最新为 2026-12-20 `0370053e`，早于未发布改动）与审计门禁（`nextAudit` 2026-12-25）并评估发布。

## 2. 候选池（去重后，承接上轮残余 + 本轮变化）

### 2.1 Backlog 候选与变化

> 评分沿用规划规范 §3.1 双轴（重要 / 紧急，1–5）。本轮未改变既有候选项的裁决语义；仅补充 2026-12-24 复核状态；新候选唯一登记均在 Backlog。

| 候选 | 来源 | 2026-12-24 复核/变化 | 重要 / 紧急 | 建议 |
| :--- | :--- | :--- | :-: | :--- |
| N9 可选 API（`selectionKey` / helper） | [2026-12-20 下游反馈汇总](./2026-12-20-downstream-feedback-consolidated.md) | 上一阶段（Phase 67）M2-3 已交付文档 recipe；本轮 `dependfix` 仍 1.8.0、`momei` 未升级，仍无多仓 API 需求；默认按 `rowKey` 父级 remap 可满足 | 3 / 2 | 保留 Backlog；本阶段仅判定表 |
| N4 可选 API（`ProgressSpinner` 任意数值 / CSS 长度 `size`） | [2026-12-20 下游反馈规划](./2026-12-20-downstream-feedback-planning.md) | 文档示例已由 Phase 67 M2-2 交付；仍仅 `afdian-linker` 单仓（6 处 64/128，且可用 CSS 变量覆盖） | 2 / 1 | 保留 Backlog；仅判定 |
| N10 `Dialog` `busy` prop | [2026-12-20 下游反馈汇总](./2026-12-20-downstream-feedback-consolidated.md) | 上一阶段（Phase 67）M2-4 已交付 `submitting` 绑定 recipe；`local-super-agent` 仍以本地 `submitting` + 按钮 disabled/loading 约束，无新增请求方 | 2 / 1 | 保留 Backlog；仅判定 |
| N11 `Toast` `dedupeKey` / `update` API | [2026-12-20 下游反馈汇总](./2026-12-20-downstream-feedback-consolidated.md) | 上一阶段（Phase 67）M2-4 已交付 300ms 本地去重 / ≤900px 定位 recipe；`local-super-agent` 仍为 1.7.0 本地 workaround；无新增请求方 | 2 / 1 | 保留 Backlog；仅判定 |
| N2 `Switch` `loading` | [2026-12-20 下游反馈规划](./2026-12-20-downstream-feedback-planning.md) | 仍仅 `afdian-linker` 1 处（本地 disabled + spinner） | 2 / 1 | 保留 Backlog 观察 |
| N3 `Textarea` / `Input` 计数字样（`showCount`） | [2026-12-20 下游反馈规划](./2026-12-20-downstream-feedback-planning.md) | 仍仅 `afdian-linker` 1 处（本地计数）；a11y 播报策略未定 | 2 / 1 | 保留 Backlog 观察 |
| `Drawer` 关闭按钮视觉盒 21.3px（新观察 K1） | 唯一登记见 [Backlog](../backlog.md) §1.5；观察见 [2026-12-24 下游反馈第二轮](./2026-12-24-downstream-feedback-round2.md) | `caomei-todo` 2026-12-24 侧栏审计记录（已有 `caomei-hit-target` 不可见扩展；下游 `deferred`，非回归）；**触发条件 = 严格视觉盒审计或第二家下游反馈**，默认维持升级时复核 | 2 / 1 | 新候选，延后；仅 N4 解除条件时作可选评估项 |
| Downstream Compat 第二轮扩面：`rss-impact-next` / `afdian-linker`（新） | 唯一登记见 [Backlog](../backlog.md) §1.8；背景见 [2026-12-24 下游反馈第二轮](./2026-12-24-downstream-feedback-round2.md) | 两者均公开仓库（`isPrivate=false`、默认 `master`）、均已消费 `1.9.0`；尚未做只读条件确认与矩阵登记；`afdian-linker` 有 `test:visual` / e2e、`rss-impact-next` 有 `test:e2e` / `test:a11y` / 阶段 2 视觉，须按能力矩阵确认可运行项 | 3 / 2 | 新候选；先只读确认能力与阻塞，再按结果条件接入（需用户裁定） |
| `Select` / `DatePicker` 面板 `visualViewport` 重定位（D2） | [2026-12-20 Phase 66 M4 记录](../../design/governance/2026-12-20-phase66-m4-mobile.md) | 2026-12-21 D2 裁定维持条件触发；本轮无真机/页面级新证据 | 2 / 2 | 保留 Backlog 条件项，不纳入推荐方案 |
| 真机验收（iOS `dvh` / 触摸惯性 / OTP 等） | Phase 42 M2 仅模拟 | 仍无设备/真机反馈；`caomei-todo` B03 仍待决策 | 3 / 2 | 保留条件项 |
| `local-super-agent` 下游身份与 1.8/1.9 升级评估 | [2026-12-24 下游反馈第二轮](./2026-12-24-downstream-feedback-round2.md) | 仍 1.7.0、无 remote；workarounds 未迁；身份待确认 | 2 / 1 | 只读确认（可并入下游联动切片） |
| 其余在册候选（`DatePicker` `disabledDates`、RTL、浮层自动层号回收 / 全局档位预算、第三方 wrapper 渲染样式通用冒烟、`semantic-release` 26 beta 转正、TS 7、桌面紧凑密度、`aria-busy` 统一、分组虚拟列表动态测量、Image 预览交互态基线、`CommandMenu` 等） | [Backlog](../backlog.md) §1.1 / §1.4 / §1.5 / §1.6 / §1.11 | 本轮无新触发证据；维持原评分与条件 | 维持 | 不纳入本阶段 |

### 2.2 阶段外事实（备查，不作为本草案动作）

| 项 | 说明 | 依据 |
| :--- | :--- | :--- |
| **发布（不预排）** | `v1.9.0..HEAD` 28 个未发布提交按 semantic-release 口径为 patch 候选（无 `feat` / breaking），`engines` 收紧与 N7/N13 修复待未来发布说明披露；**本轮不规划、不预排发布**，待用户另行特别授权且满足窗口日 / ≥5 天最小间隔后再评估 | 发布指南 §1；`docs/plan/roadmap.md` §1；本仓 `latest = 1.9.0` |
| **`caomei-todo` Compat 首跑** | `caomei-todo` 在 Phase 67 M3-1 已登记但因 Phase 67 不发布**从未真实运行**；其首次真实运行通常在发布自动 dispatch 或用户授权 `workflow_dispatch` 时发生 | `.github/workflows/downstream-compat.yml`；Phase 67 M3-1 记录 |
| **周回归 / 审计门禁** | 最新周回归为 2026-12-20（`0370053e`，早于未发布改动）；`nextAudit` 为 2026-12-25；按发布指南须在待发布 HEAD 上复核（仅在用户另行授权发布时执行） | `docs/design/governance/audit-state.json`；发布指南 §1 / §10.1 |

## 3. 下一阶段方案对比（均不含发布）

| 方案 | 主线与范围 | 预估工作量 | 优点 | 风险 / 不足 | 结论 |
| :--- | :--- | :-: | :--- | :--- | :--- |
| **方案 A（最小收口：下游反馈回收）** | 仅只读回收 7 家升级状态与 workaround 残留（`momei` / `dependfix` / `caomei-todo` 是否升 1.9，`local-super-agent` 身份/升级评估）；不扩 Compat、不做判定表 | 1 主线 / 2 固定原子；约 1–1.5 人日 | 交付最快、纯只读 | Compat 扩面、可选 API 判定与 `Drawer` 观察项均无载体 | 可接受的最小备选 |
| **方案 B（推荐：下游兼容扩面与可选 API 判定）** | **M1** 下游联动与兼容扩面（`rss-impact-next` / `afdian-linker` Compat 只读确认与条件登记、下游升级反馈回收、`local-super-agent` 身份/升级只读确认，另有 1 个可选同步切片）；**M2** 可选 API 多仓判定表 + `Drawer` 视觉盒条件评估（未触发条件时不计入固定原子） | 2 主线 / **4 固定原子 + 2 可选**（M1-4 可选、M2-2 条件项）；固定约 2–3 人日，含可选约 3–4 人日 | 不新增 API、不发布；一次收齐「Compat 扩面 + 升级回收 + 判定表」，与 Phase 67 收口衔接 | Compat 扩面依赖用户裁定与只读确认；新条目首次 run 可能暴露下游自身漂移（需按 revision 归因）；`Drawer` 条件项默认不触发 | **推荐** |
| **方案 C（能力扩展，不发布）** | 方案 B + N10 `Dialog busy` / N11 `Toast dedupeKey/update` / N9 `selectionKey` / N4 `ProgressSpinner size` API / N2 / N3 + D2 面板 `visualViewport` | 3 主线 / 10–12 原子；约 10–18 人日 | 一次补齐多处可选 API 缺口 | 当前仅单仓/单次反馈证据，API 面与设计成本高；与 D3「先文档、待多仓确认」口径相反 | 不推荐本轮直接启动；先做判定表再按用户裁定另立项 |
| **方案 D（不登记阶段，仅阶段外只读跟踪）** | 不立项；只在下一次规划窗口前做一次只读回收 | 0 新开发；约 0.25–0.5 人日 | 零范围风险 | 下游升级收尾、Compat 扩面与判定表均无载体 | 仅适合用户暂不排期的场景 |

**推荐**：**方案 B**。理由是：本轮只读回收未发现新增上游缺陷，且发布按既定规则另行授权，不在规划内预排；不新增 API 的前提下，把 `rss-impact-next` / `afdian-linker` 的 Compat 扩面只读确认、`local-super-agent` 身份/升级确认、1.8.0 下游升级回收和可选 API 判定表收口，能以最低风险闭合本轮反馈循环，并为后续发布/API 决策提供依据。

## 4. 推荐方案 B 切片（需用户批准后才登记）

> 单条 ≤10 文件 / ≤800 行新增；每个实现类切片独立中文 Conventional Commit 与独立 Review Gate；下游动作全部只读；不含发布动作（发布另行特别授权）。

### M1 下游联动与兼容扩面（3 固定 + 1 可选）

| 切片 | 范围 | 验收标准 | 依赖 / 风险 | 估算 |
| :--- | :--- | :--- | :--- | :-: |
| M1-1 Downstream Compat 扩面只读确认（`rss-impact-next` / `afdian-linker`） | 只读确认两者公开可检入、默认分支、包管理器/Node、`typecheck` / `build` 命令及关键流/视觉能力（`afdian-linker` 有 `test:visual` / e2e，`rss-impact-next` 有 `test:e2e` / `test:a11y` / 阶段 2 视觉）；**按能力矩阵处理**：可在本工作流运行的关键流 / 视觉接入 `critical-command` / `visual-command`，确有环境阻塞则像 `caomei-todo` 一样逐条写明具体阻塞（浏览器 / 字体 / 数据夹具 / 凭据等）与风险并登记未覆盖；满足条件则登记矩阵并同步 `downstream-compat.yml` 头注释、发布指南 §10 中英、`downstream-compat-matrix` 契约测试；不满足只记录结论 | 若接入：最低 `typecheck` + `build` 必接，关键流 / 视觉按实际能力接入或按上述口径登记未覆盖 + 风险；不修改下游、不触发真实 run；契约测试通过；若任一不满足，结论落记录不改矩阵 | 依赖用户裁定是否扩面；外部仓库可能变化；新增条目真实 run 留至下次发布 / 用户授权 dispatch | 0.5–1 人日 |
| M1-2 下游升级反馈回收与 Backlog/草案同步 | 只读回收 7 家最新 HEAD / 版本 / 升级状态 / workaround 残留（`momei` / `dependfix` / `caomei-todo` 是否升级 1.9；`local-super-agent` 是否启动评估）；更新 `docs/plan/backlog.md` §1.8 与 `docs/plan/drafts/2026-12-24-downstream-feedback-round2.md` 为最新快照；不改下游 | 版本/提交/日期/证据可追溯；不把未升级写成已解决；不修改下游仓库 | 只读；依赖各仓最新状态，须记录时点；不改 Backlog 裁决语义 | 0.5–1 人日 |
| M1-3 `local-super-agent` 下游身份与 1.8/1.9 升级评估（只读） | 确认其是否正式下游 / 是否具备 remote / 升级到 1.8/1.9 的阻碍（Toast / Dialog workaround 可迁移至 Phase 67 recipe）；只读输出结论，不写下游 | 结论落反馈回收记录或独立治理记录（若需要）；若身份未确认则明确维持 Backlog §1.8 观察 | 无 remote；身份需用户确认；不修改下游 | 0.25–0.5 人日 |
| M1-4（可选）下游候选池同步 | 若 `momei` 阶段选定候选 H 或 `caomei-todo` / `dependfix` 启动 1.9 升级，只读回收其进入/完成状态并同步本轮快照与 Backlog §1.8 | 状态与证据一致；不虚报升级完成 | 依赖下游阶段决定 | 0.25 人日（可选） |

### M2 可选 API 判定与条件观察项（1 固定 + 1 条件）

| 切片 | 范围 | 验收标准 | 依赖 / 风险 | 估算 |
| :--- | :--- | :--- | :--- | :-: |
| M2-1 可选 API 多仓确认判定表 | 基于 2026-12-24 与升级后的下游状态，对 N9 / N4 / N10 / N11 / N2 / N3 逐项汇总：现有 workaround、升级后可收敛点、是否 ≥2 家下游或用户明确需求、最小 API 设计与风险；输出「升（进入后续阶段）/ 留 Backlog / 弃」判定表并交用户裁定；不改公共 API | 每项有来源/证据与唯一结论；未获裁定的 API 不实现；与 Backlog 同步，不预写案例 | 只读、文档；避免把单仓证据写成多仓需求 | 0.5 人日 |
| M2-2（**条件项，不计入固定原子**）`Drawer` 关闭按钮视觉盒评估与最小修复 | 仅在用户裁定解除 Backlog §1.5 触发条件时纳入（当前仅 `caomei-todo` 单仓、下游 `deferred`，触发条件「严格视觉盒审计或第二家下游反馈」未命中）：复核关闭按钮实际命中区是否 ≥24px（`caomei-hit-target` 不可见扩展）与视觉盒 21.3px 的来源；若确认需要，最小调整视觉盒/样式（不改其他组件、不扩大 44px 默认控件），补 E2E / 视觉基线归因与文档；否则维持「命中区已 ≥24，视觉盒 21.3px 为既定形态」记录 | 实测命中区与视觉盒数据；若改：不回归触摸密度 / 24px 命中区 / 视觉基线（逐张归因）；若不起：结论写入 Backlog/反馈记录；仅 Chromium 证据，真机仍另列 | 低风险；需先测 `getBoundingClientRect` / `elementFromPoint` / 现有 hit-target 契约；若改 CSS 需检查视觉基线与样式钩子 | 0.5–1 人日（条件） |

**合计（推荐方案 B）**：2 主线 / **4 固定原子 + 2 可选**——固定 = M1-1~3（3）+ M2-1（1）；可选 = M1-4（下游同步，可选）、M2-2（条件项，默认不触发）。固定约 **2–3 人日**，含可选项约 **3–4 人日**（不含等用户裁定、下游自身升级）。

## 5. 不纳入 / 明确边界

- **发布**：不在本草案规划范围；按发布指南 §1 非窗口日不提议、不预排；发布须用户另行特别授权并满足窗口日与 ≥5 天最小间隔后单独评估。
- **不纳入**：D2 面板 `visualViewport` 重定位（维持条件触发，除非用户另授权）；真机验收（等待设备/外部条件）；RTL；`DatePicker` 禁用日期；N2/N3/N4/N9/N10/N11 的新增实现（本轮仅判定表）；TS 7 / `semantic-release` beta 等既有工具链暂缓项；其他 P2/P3 系统升级。
- **下游边界**：只读；不修改下游仓库、不开 issue/PR、不代改下游；`workflow_dispatch` 仅可在用户授权后执行。
- **质量门**：代码/配置变更按 `verify:release`（或受影响最小值）；文档按 `lint:md:check`、`docs:check`、`docs:build`；UI/移动变更走真实浏览器验证；每个切片独立 Review Gate Pass；`V` 阶段在无 UI 影响时注明跳过。
- **未覆盖**：发布相关门禁（周回归 HEAD 复核、`nextAudit` 2026-12-25 与审计门禁）仅在用户另行授权发布时执行；Compat 新条目首次真实 run 存在下游漂移风险；`Drawer` 观察项仅 `caomei-todo` 单仓证据。

## 6. 待用户裁定项（确认后才登记阶段 / 执行）

> 依规划规范 §3.10，关键提问收敛为 4 项（N1–N4，≤5）。

| 编号 | 问题 | 推荐 | 备选 |
| :--- | :--- | :--- | :--- |
| N1 | 下一阶段是否立项、采用哪个方案与容量？ | **方案 B（下游兼容扩面与可选 API 判定）**，2 主线 / 4 固定原子 + 2 可选（固定约 2–3 人日，含可选约 3–4 人日） | A（仅下游反馈回收）/ C（含可选 API 实现）/ D（不登记阶段，仅阶段外跟踪） |
| N2 | Downstream Compat 是否扩面到 `rss-impact-next` / `afdian-linker`？是否授权对 `caomei-todo` 做一次 `workflow_dispatch` 首跑验证？ | 先只读确认能力与阻塞，再按能力矩阵条件接入（最低 `typecheck` + `build`，可运行的关键流 / 视觉接入，阻塞项逐条登记未覆盖 + 风险）；`caomei-todo` 首跑待用户授权 dispatch 或随未来发布自动触发 | 维持四家矩阵；不 dispatch，只等未来发布触发 |
| N3 | 可选 API（N9 / N4 / N10 / N11 / N2 / N3）与 D2 面板 `visualViewport` 本阶段处理方式？ | 可选 API 仅做 M2-1 判定表；D2 维持条件项（不纳入） | 挑选部分 API 进入实现（需另列 API 设计与验收） / D2 纳入实现 |
| N4 | 是否解除 `Drawer` 关闭按钮视觉盒观察项（Backlog §1.5）的触发条件并作 M2-2 条件评估？ | 默认维持条件项与升级时复核（不占固定原子、不单独评估） | 解除触发条件并纳入条件小切片评估（0.5–1 人日），按实测决定最小修复或记录不修 |

**默认落定（不单独提问）**：下游升级反馈与工作区/行号证据以每次回收时点为准，记录日期与 SHA；`local-super-agent` 身份未确认前维持 Backlog §1.8 观察；不新增运行时依赖、不引入新 API。

## 7. 风险与回滚

- **Compat 扩面风险**：新条目 `rss-impact-next` / `afdian-linker` 在首次真实 run 中可能受下游自身改动影响（`downstream-compat` 记录 revision 归因）；如遇失败先按 revision 判定是否下游漂移，不直接归因上游；新条目若无可运行的关键流/视觉须按 `caomei-todo` 口径逐条登记未覆盖 + 风险。
- **下游状态漂移**：`momei` 候选 H、`caomei-todo` / `dependfix` 1.9 升级与 `local-super-agent` 身份都将变化（部分下游在 2026-12-24 快照后已有新提交）；每次回收须记录日期与 SHA，不把未升级/未提交当作已验收。
- **观察项风险**：`Drawer` 21.3px 视觉盒是已有 `caomei-hit-target` 的形态，修改可能影响视觉基线与既有抽屉高度；若改必须逐张归因并按切片回滚；M2-2 默认不启动时合计仍为 **4 固定原子**。
- **回滚**：每个切片独立提交；M1 / M2 多为文档或只读记录，可独立 revert；不新增 API 代码、不改默认行为。
- **非目标**：不自动立项、不预分配阶段编号、不新增运行时依赖、不预排发布动作、不把本草案当作实现或发布授权。

## 8. 证据与边界

- 只读依据：`docs/plan/drafts/2026-12-24-downstream-feedback-round2.md`、`docs/design/governance/2026-12-22-phase67-archive.md`、`docs/design/governance/2026-12-21-phase67-registration.md`、`docs/design/governance/2026-12-21-phase67-m3-2-downstream-1.9.0-feedback.md`、`docs/plan/backlog.md`、`docs/plan/roadmap.md`、`docs/design/governance/audit-state.json`、[发布指南 §1](../../guide/release.md)，以及各下游仓库只读 `git log` / `package.json` / `pnpm-lock.yaml` / 规划审计记录。
- 工作量估算为规划级（业余时间口径），实施前按登记与用户裁定复核；本草案未运行任何测试/构建，也不改运行代码、依赖或发布配置。
