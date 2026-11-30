# 待办事项

本文档记录当前阶段状态与未完成项；准入、命名与阶段衔接规则见 [规划规范](../standards/planning.md)。已交付内容只保留在[待办归档](./todo-archive.md)与 git 历史，本文档不复写。

## 当前状态

**当前无进行中阶段。** 最近一个阶段已于 2026-12-01 完成并归档；下一阶段须经评估、Backlog 落点与用户裁定后重新登记，不在本文档预登记候选。

尚未进入阶段的候选见 [Backlog](./backlog.md)，周期性治理见 [长期任务](./recurring.md)，发布节奏与授权见 [发布指南](../guide/release.md) §1。

## 未完成项汇总

> 本节仅为**状态指针**，用于跨阶段可见性，不构成条目登记、不构成启动授权。条件触发候选、已发布版本、长期任务与归档遗留均以各自单一载体为准，本节不再复写。

- **真机验收**：iOS `dvh` 真实收缩、触摸滚动惯性、OTP 自动填充与触摸拖拽仍无真机执行，等待设备或真机反馈（候选与触发条件见 [Backlog](./backlog.md) §1.5）。
- **可选 peer**：esbuild-only 与 Vite 已证；webpack 消费方未取证（环境无 webpack），补测条件见 [Backlog](./backlog.md) §1.6。
- **capture 装置追认**：移除 `hit-form.radio` 宿主采样、剔除 `aria-describedby` 两项公共装置改动待用户追认（[Phase 48 M1 记录](../design/governance/2026-11-30-phase48-m1-gate-red-dots.md) §3.5）。
- **发布窗口**：`1.5.0` 于 2026-11-29 发布，最早可发布日为 2026-12-04；一般只在周末决策，任何发包执行前须用户最终授权（安全更新同样须授权）。
- **下游复验**：`caomei-auth` 已升 1.5.0；`momei` / `dependfix` 仍为 1.4.x，等待下游升级与反馈（历史读数见 [下游复验记录](../design/governance/2026-11-30-phase47-m4-2-downstream-reverification.md)）。`caomei-auth` 视觉回归在 CI 内不可覆盖，按风险登记。
