# 待办事项

本文档记录当前阶段状态与未完成项；准入、命名与阶段衔接规则见 [规划规范](../standards/planning.md)。已交付内容只保留在[待办归档](./todo-archive.md)与 git 历史，本文档不复写。

## 当前状态

**当前进行中阶段：Phase 68 下游兼容扩面与可选 API 判定**。用户 2026-12-25 通过收件箱决策卡（`dig_963799ec` / `dec_80c0f3fd`）选择**「方案 B + 两仓最低面扩面（推荐）」**，见 [Phase 68 登记批次](../design/governance/2026-12-25-phase68-registration.md)、[2026-12-25 方案 B 预评估](./drafts/2026-12-25-round2-plan-b-preassessment.md) 与 [2026-12-24 下一阶段规划草案](./drafts/2026-12-24-next-stage-planning.md)。本阶段 **2 条主线 / 4 条原子条目**（构成对账 3 + 1 = 4）：M1 下游联动与兼容扩面（3）、M2 可选 API 多仓判定（1）。可选 API 6 项（N9/N4/N10/N11/N2/N3）全部留 Backlog 不实现；`Drawer` 条件项未触发维持条件项；`caomei-todo` 首次 `workflow_dispatch` 需单独授权，本阶段不做；`latest` = `1.9.0`，本阶段不发布。

## 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 下游联动与兼容扩面 | 3 / 3 | 已闭环 | 见交付记录 | 见 RG 工件 | 3 → 3 |
| M2 可选 API 多仓判定 | 1 / 1 | 已闭环 | 见交付记录 | 见 RG 工件 | 1 → 1 |

## Phase 68 原子条目

| 编号 | 主线 | 条目 | 验收状态 |
| :--- | :--- | :--- | :--- |
| M1-1 | M1 | `Downstream Compat` 扩面至 `rss-impact-next` / `afdian-linker`（两仓最低 `typecheck` + `build`） | 已交付 |
| M1-2 | M1 | 7 家下游升级反馈回收与快照同步 | 已交付 |
| M1-3 | M1 | `local-super-agent` 身份与 1.8/1.9 升级只读确认 | 已交付 |
| M2-1 | M2 | 可选 API 多仓判定表（N9/N4/N10/N11/N2/N3）与 D2 条件记录 | 已交付 |

## 未完成项指针

> 未完成项与条件候选见 [Backlog](./backlog.md)，周期性治理见[长期任务](./recurring.md)，阶段规划依据见[2026-12-25 方案 B 预评估](./drafts/2026-12-25-round2-plan-b-preassessment.md) 与 [2026-12-24 下一阶段规划草案](./drafts/2026-12-24-next-stage-planning.md)；发布按[发布指南](../guide/release.md) §1 的强制授权规则执行；已完成阶段见[待办归档](./todo-archive.md)。
