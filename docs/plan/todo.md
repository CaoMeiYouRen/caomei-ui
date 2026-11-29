# 待办事项

本文档记录当前阶段状态与未完成项；准入、命名与阶段衔接规则见 [规划规范](../standards/planning.md)。已交付内容只保留在[待办归档](./todo-archive.md)与 git 历史，本文档不复写。

## 当前状态

**当前无进行中阶段**。上一阶段的交付清单、质量门读数与归档动作见[治理索引](../design/governance/index.md)中的归档批次记录（本段只做状态指针，不复写阶段编号与交付内容）。

下一阶段的候选见 [Backlog](./backlog.md)，周期性治理见 [长期任务](./recurring.md)；阶段启动须用户明确授权。

## 未完成项汇总

> 本节仅为**状态指针**，用于跨阶段可见性，不构成条目登记、不构成启动授权。条件触发候选、已发布版本、长期任务与归档遗留均以各自单一载体为准，本节不再复写。

- **可选 peer 结构改进（chart / editor 两族）**：`qrcode` 一族已随 `1.5.0` 改为直接依赖并解决（见 [qrcode 直接依赖记录](../design/governance/2026-11-29-qrcode-direct-dependency.md)）；`vue-echarts` + `echarts`、`md-editor-v3` 两族仍在 [Backlog](./backlog.md) §1.6 等用户裁定修法。
- **真机验收**：iOS `dvh` 真实收缩、触摸滚动惯性、OTP 自动填充与触摸拖拽仍无真机执行，等待设备或真机反馈。
- **`1.5.0` 发布收口**：已获用户授权，按[发布指南](../guide/release.md)经 `release.yml` 执行（见 [Phase 46 归档批次](../design/governance/2026-11-29-phase46-archive.md) §4）。
