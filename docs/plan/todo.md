# 待办事项

本文档记录当前阶段状态与未完成项；准入、命名与阶段衔接规则见 [规划规范](../standards/planning.md)。已交付内容只保留在[待办归档](./todo-archive.md)与 git 历史，本文档不复写。

## 当前状态

**当前进行中阶段：Phase 69 下游 1.9.1 联动与 Compat 能力评估**。用户 2026-12-30 选择下一阶段方案 A（**5 固定原子 + 1 可选**），见 [Phase 69 登记批次](../design/governance/2026-12-30-phase69-registration.md) 与 [2026-12-30 下一阶段规划评估](./drafts/2026-12-30-next-stage-planning.md)。本阶段 **2 条主线 / 5 条原子条目**（构成对账 4 + 1 = 5；可选条件项另见登记记录 §2.2，不计入固定原子），**5 个固定原子已全部交付；可选条件项经评估条件不满足、未激活**（未改 workflow / 未触发真实 run）。顺带核查（3 个未发布依赖提交、`Dependabot Updates` failure、`2027-01-01` 月度 deep 审计安排）已落档，不计入原子。`latest` = `1.9.1`；不发布、不预排 1.9.2；可选 API 六项 / `Drawer` / D2 / 真机 / RTL 等维持 Backlog / 条件项，不启动。

## 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 下游 1.9.1 联动与反馈回收 | 4 / 4 | 已闭环 | 单批本地提交 | 见 RG 工件 | 4 → 1 |
| M2 Compat 关键流与视觉能力评估 | 1 / 1 | 已闭环 | 单批本地提交 | 见 RG 工件 | 1 → 1 |

## Phase 69 原子条目

| 编号 | 主线 | 条目 | 验收状态 |
| :--- | :--- | :--- | :--- |
| M1-1 | M1 | 7 家下游 1.9.1 使用反馈回收 | 已交付 |
| M1-2 | M1 | Downstream Compat 1.9.1 首跑复盘 | 已交付 |
| M1-3 | M1 | `local-super-agent` 边界 / 身份 / remote 观察 | 已交付 |
| M1-4 | M1 | 可选 API 六项复核（维持 Backlog） | 已交付 |
| M2-1 | M2 | Compat 关键流 / 视觉能力评估（可选条件实施见登记记录 §2.2） | 已交付 |

## 未完成项指针

> 未完成项与条件候选见 [Backlog](./backlog.md)，周期性治理见[长期任务](./recurring.md)，阶段规划依据见 [2026-12-30 下一阶段规划评估](./drafts/2026-12-30-next-stage-planning.md)；发布按[发布指南](../guide/release.md) §1 的强制授权规则执行；已完成阶段见[待办归档](./todo-archive.md)。本阶段交付记录：[7 家下游反馈回收](../design/governance/2026-12-30-phase69-m1-1-downstream-feedback.md)、[Compat 首跑复盘](../design/governance/2026-12-30-phase69-m1-2-compat-review.md)、[`local-super-agent` 观察](../design/governance/2026-12-30-phase69-m1-3-local-super-agent.md)、[可选 API 复核](../design/governance/2026-12-30-phase69-m1-4-optional-api.md)、[Compat 能力评估与条件结论](../design/governance/2026-12-30-phase69-m2-1-compat-capability-assessment.md)、[依赖与审计核查](../design/governance/2026-12-30-phase69-deps-and-audit-check.md)；阶段结束前待用户另行授权归档与后续发布窗口。
