# 待办事项

本文档记录当前阶段状态与未完成项；准入、命名与阶段衔接规则见 [规划规范](../standards/planning.md)。已交付内容只保留在[待办归档](./todo-archive.md)与 git 历史，本文档不复写。

## 当前状态

**当前无进行中阶段**（上一阶段已完成并归档；下一阶段待规划）。已发布版本 `1.6.0`（`latest`）；候选与长期任务见 [Backlog](./backlog.md) / [长期任务](./recurring.md)。

## 未完成项汇总

> 本节仅为**状态指针**，用于跨阶段可见性，不构成条目登记、不构成启动授权。条件触发候选、已发布版本、长期任务与归档遗留均以各自单一载体为准，本节不再复写。

- **真机验收**：iOS `dvh` 真实收缩、触摸滚动惯性、OTP 自动填充、触摸拖拽仍无真机执行；`PinchZoom` 实现后需补真机手感核验，等待设备或真机反馈（候选与触发条件见 [Backlog](./backlog.md) §1.5）。
- **下游复验**：`1.6.0` 发布后 `caomei-auth` / `dependfix` typecheck·build 通过（关键流 / 视觉未配置）；`momei` 移动端编辑器因未传可选 peer `kernel` 失败，需在下游接入 `kernel` 后重跑复验（本仓不修改下游仓库）。详见[下游复验记录](../design/governance/2026-12-05-phase56-m1-4-downstream-reverification.md)。
- **周回归基础设施**：E2E job 未先 `pnpm build`，`mobile-perf` 3 个用例因缺 `dist` 非阻断失败；再评估触发 = 下次维护 workflow 或连续两周失败。
- **依赖安全告警**：Dependabot `glob` #85（medium）/ `minimatch` #86（low）可暂缓；再评估触发 = 依赖升级窗口或升为 high / critical。
- **UI 审计 findings 复验**：Phase 55 已修复并交付；待新的 `standard` / `deep` UI 审计复验并把状态更新为 `verified`。`UI-B01` / `UI-B02` 在 `verified` 前阻断 release；`UI-W03` 为必修 warning。见 [审计记录](../design/governance/2026-12-05-ui-design-audit.md)、[Phase 55 归档](../design/governance/2026-12-05-phase55-archive.md) 与 [Backlog](./backlog.md) §1.6。
- **caomei-todo 下游同步**：其 `00-charter.md` / `AGENTS.md` / `02-architecture.md` 仍写「手势上游非目标」，需在 caomei-todo 侧开条目同步（本仓不修改下游仓库）。
