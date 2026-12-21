# 待办事项

本文档记录当前阶段状态与未完成项；准入、命名与阶段衔接规则见 [规划规范](../standards/planning.md)。已交付内容只保留在[待办归档](./todo-archive.md)与 git 历史，本文档不复写。

## 当前状态

**当前进行中阶段：Phase 67 下游反馈收口、样式契约与移动体验巩固**。用户 2026-12-21 裁定采用方案 A、D1–D5 按推荐值执行，见 [Phase 67 登记批次](../design/governance/2026-12-21-phase67-registration.md) 与 [2026-12-21 下一阶段规划草案](./drafts/2026-12-21-next-stage-planning.md)。**4 条主线 / 9 条原子条目**（构成对账 2 + 4 + 2 + 1 = 9）；`latest` = `1.9.0`；**本阶段不发布**（D5：发布须单独授权）。

## 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 缺陷修复与 a11y 微修 | 2 / 2 | 已闭环 | `9747cf5b` / `beb4415e` / `61e7e4e1` | RG Pass | 2 → 3 |
| M2 样式覆盖与迁移文档契约 | 4 / 4 | 已闭环 | `866a2a91` / `c04946e5` / `03eeb3a3` / `820ec88f` / `b8b2dcbd` | RG Pass | 4 → 5 |
| M3 下游联动与兼容扩面 | 2 / 2 | 已闭环 | `c94aaea6` / `b1f7dd6d` | RG Pass | 2 → 2 |
| M4 移动端体验核验 | 1 / 1 | 已闭环 | `ad4b4b56` | RG Pass | 1 → 1 |

## Phase 67 原子条目

| 编号 | 主线 | 条目 | 验收状态 |
| :--- | :--- | :--- | :--- |
| M1-1 | M1 | `DataTable` `setPageSize` 双 `page` 修复与测试 | 已交付 |
| M1-2 | M1 | `Button` `reduced-motion` 加载指示 | 已交付 |
| M2-1 | M2 | 主题/样式覆盖契约文档 | 已交付 |
| M2-2 | M2 | 剩余迁移/组件页文档补齐 | 已交付 |
| M2-3 | M2 | `DataTable` 受控 selection remap recipe | 已交付 |
| M2-4 | M2 | Dialog `submitting` 绑定与 Toast 去重/移动端定位 recipe | 已交付 |
| M3-1 | M3 | `Downstream Compat` 扩面只读确认与条件接入 | 已交付 |
| M3-2 | M3 | 1.9.0 下游升级反馈回收与记录 | 已交付 |
| M4-1 | M4 | 1.9.0 移动端体验回归与确认问题小修 | 已交付 |

## 未完成项指针

> 未完成项与条件候选见 [Backlog](./backlog.md)，周期性治理见[长期任务](./recurring.md)，阶段规划依据见[2026-12-21 下一阶段规划草案](./drafts/2026-12-21-next-stage-planning.md)；发布按[发布指南](../guide/release.md) §1 的强制授权规则执行；已完成阶段见[归档索引](./todo-archive.md)。
