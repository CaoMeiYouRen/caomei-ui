# 待办事项

本文档记录当前阶段状态与未完成项；准入、命名与阶段衔接规则见 [规划规范](../standards/planning.md)。已交付内容只保留在[待办归档](./todo-archive.md)与 git 历史，本文档不复写。

## 当前状态

**当前无进行中阶段**。下一阶段范围在用户决策前不登记；已完成阶段记录迁入待办归档（入口见[路线图 §5](./roadmap.md#_5-归档索引)）。

## 未完成项汇总

> 本节仅为**状态指针**，用于跨阶段可见性，不构成条目登记、不构成启动授权。

- **发布**：`1.6.0` 为 `latest`；`1.7.0` 窗口 **2026-12-12**，由用户触发；发布前须先跑 `check:audit-gate` 与安全告警门禁，并验证 `semantic-release` 26 的真实 OIDC 发布。
- **安全**：SEC-B02 已以组件页信任边界收口；SEC-B03 / B04 / B05 为已留痕的 low 豁免（逐项「理由 + 复核条件」见[安全项决策留痕](../design/governance/2026-12-07-phase58-m2-1-security-decisions.md)），下一轮安全审计按复核条件对照。
- **组件能力**：[Backlog §1.11](./backlog.md#_1-11-高级组件候选-管理端与效率向) 余 `FileUpload` 单行变体（3/2）与命令面板（1/1）两项候选。
- **真机验收**：iOS `dvh` 真实收缩、触摸滚动惯性、OTP 自动填充、触摸拖拽、软键盘遮挡仍无真机执行（Backlog §1.5）。
- **下游复验**：`momei` 需补可选 peer `kernel` 后重跑；`caomei-todo` 文档仍写「手势上游非目标」。
- **移动端组件扩充**：四项条件候选维持触发条件，等待页面级证据（Backlog §1.5）。
- **工具链**：`semantic-release` 26 的 beta 插件（commit-analyzer 14-beta / release-notes-generator 15-beta）转正跟踪见 Backlog §1.6。
