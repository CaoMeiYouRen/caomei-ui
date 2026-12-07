# Phase 58 登记批次（2026-12-07）

- 授权：用户 2026-12-07 就 [第四十二轮范围评估](./2026-12-07-next-stage-scope-evaluation-42.md) 决策 **D1 = D（新能力优先）+ 备注「B+C+D」/ D2 = 本阶段不发布 / D3 = 安全项立即插队 / D4 = Phase 57 现在归档 / D5 = 组件缺口复盘纳入阶段内**。
- 阶段名：**安全质量收尾与组件能力规划**；阶段编号 **Phase 58**（已有最大编号 + 1，经用户授权启动）。
- 本阶段**不发布**，`latest` 维持 `1.6.0`；发布窗口由用户另行决定。
- D3（SEC-B01 / `ws` high）已于 2026-12-07 阶段外完成（`220c4263`），不计入本阶段条目；D4 归档已完成（`b2d213b9`）。

## 1. 范围

用户取向为「新能力优先（D）+ B/C 的安全与质量收尾」。**组件实现批次必须以 M1 复盘结果为输入**，按规划规范 §3 不得预登记未规划的组件条目；M1 完成后由用户确认组件批次，再按规范登记（可作阶段内追加，或另立 Phase 59）。

## 2. 原子条目

| 条目 | 重要 / 紧急 | 验收口径 | 文件面 | 依赖 |
| :--- | :-: | :--- | :--- | :--- |
| M1-1 组件缺口盘点 | 3 / 2 | 对照 PrimeVue / Element Plus 组件清单与三仓下游用量（快照日期 + 命令），产出缺口与重复实现清单 | 治理记录 / 检索命令证据 | 无 |
| M1-2 组件候选登记 | 3 / 2 | 按规划规范 §3.1 给出重要 / 紧急评分与象限建议；更新 Backlog §1.11；提出下一批组件候选（≤5 项） | `docs/plan/backlog.md` / 治理记录 | M1-1 |
| M2-1 富文本信任边界与低风险安全项 | 4 / 3 | `rich-text-editor` 组件页写明 mermaid / katex / echarts / iframe 信任边界与下游消毒责任；SEC-B03 ~ B05 只做**决策留痕**（逐项写「修复 / 豁免 + 理由 + 复核条件」），不在本条目改代码 | 组件页中英 / `docs/design/governance/` 记录 | 无 |
| M2-2 `ws` / `.env` 后续复核 | 5 / 3 | 确认 `ws@8.23.1` 与 `.env` 忽略在 CI 与本地一致；若 Dependabot 重开同源告警，记录复现与处置 | 治理记录 / 依赖配置 | 无 |
| M3-1 混色语义 token（8% 面） | 3 / 3 | 9 个组件（select / multi-select / auto-complete / combobox / dropdown-menu / context-menu / menubar / menu / date-picker month-year-panel）的 8% 文本色混色归纳为 `--caomei-color-bg-hover` / `--caomei-color-bg-selected`；保留逐组件覆盖钩子；`capture:styles` 0 差异 | `src/styles/theme.css` / 9 组件 | 无 |
| M3-2 例外基底与文档 | 3 / 3 | `tree`（6% over transparent）与 `data-table` 行 hover（4% over bg）单独归纳或显式声明不收敛；更新 `design-spec` token 表 | `tree/tree.vue` / `data-table/data-table.vue` / `docs/design/design-spec.md` | M3-1 |
| M3-3 审计门禁结构校验 | 3 / 2 | `check-audit-gate` 增加 `lastUiAudit` / `lastSecurityAudit` 与记录路径、日期、结论一致性校验；补正向 / 负向单测 | `scripts/governance/check-audit-gate.mjs` / 单测 / 审计规范 | 无 |
| M3-4 check-design 档位校验补强 | 3 / 2 | `xlarge` 档位块纳入 G1 校验（`NON_CUSTOM_MODIFIERS` / 枚举按契约调整），不误伤 `ComponentSize` 与 `src/types.ts` 一致性规则；补单测 | `scripts/governance/check-design.mjs` / 单测 | 无 |
| M4-1 阶段收口 | 3 / 2 | 更新 todo / roadmap / 归档载体；执行阶段收口门槛复核；全部治理门禁通过 | `docs/plan/**` / 治理索引 / `.session` | M1 ~ M3 |

**构成对账**：4 条主线 / **9 条原子条目**（2 + 2 + 4 + 1 = 9）。

## 2.1 主线范围与最小验收

- **M1 组件缺口复盘**：只做盘点与候选登记，不实现组件；最小验收 = 清单 + 评分 + Backlog 更新，Review Gate quick。
- **M2 安全收尾**：只做信任边界文档与 SEC-B03~B05 决策留痕，不改代码；最小验收 = 文档段落 + 逐项处置记录，`lint:md` / `governance:check`。
- **M3 质量与治理**：M3-1 / M3-2 拆批（token 层 → 例外基底）；M3-3 / M3-4 只改守卫与单测。最小验收 = 定向单测 + `capture:styles` 0 差异 + 全量视觉。
- **M4 收口**：同步全部规划载体与 `.session`，跑第 63 轮门槛复核与 `governance:check` / `docs:check`。

## 3. 非目标

- 不发布 `1.7.0`。
- 不在 M1 完成前登记具体组件实现条目；不预分配 Phase 59。
- 不做 RTL、真机验收、TS 7 / semantic-release 26、Tailwind preset / Storybook / 多版本文档。
- 不改下游仓库；`momei` 的 `kernel` 接入属下游侧。
- 不拆分 `cmyr` 全局技能 / agent 资产。

## 4. 容量与批次

- 9 条原子条目，单条 ≤10 文件 / ≤800 行；拆分后 **M3-1 = 10 文件**（theme.css + 9 组件）、**M3-2 = 3 文件**（tree / data-table / design-spec），均不越阈值。
- 建议顺序：M1（复盘）→ M3-1（质量）→ M2（安全/文档）→ M3-3 / M3-4 → M4 收口；M2-2 可与 M2-1 同批。

## 5. 下游影响

- M3-1 新增语义 token 属纯增量（保留原覆盖钩子），不改变既有默认渲染值以外的行为；M2-1 只补文档信任边界；M3-3 只增强本地/CI 门禁。
- 组件实现批次尚未登记，下游无新增 API 影响。

## 6. 载体同步

- `docs/plan/todo.md`（当前阶段 / 进度表 / 条目表）、`docs/plan/roadmap.md`（§1 与阶段表）、`docs/plan/backlog.md`（迁出三行、补发布窗口候选）、`docs/design/governance/index.md`（本批次）、`.session`（Phase 58 任务态）同批更新。
- M1 完成后，组件实现批次按规范另行登记（可阶段内追加，需用户确认）。

## 7. 风险

| 风险 | 处置 |
| :--- | :--- |
| 组件复盘结论超出本阶段容量 | 只登记候选，不插队实现；由用户决定是否另立阶段 |
| M3-1 视觉基线漂移 | 先做计算样式等价（`capture:styles`），再按需重冻结代表性基线 |
| 审计门禁结构校验误伤历史状态 | 仅校验字段存在与路径/日期格式，不做结论强弱判定；补负向对照 |
