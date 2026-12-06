# 待办事项

本文档记录当前阶段状态与未完成项；准入、命名与阶段衔接规则见 [规划规范](../standards/planning.md)。已交付内容只保留在[待办归档](./todo-archive.md)与 git 历史，本文档不复写。

## 当前状态

**当前进行中阶段：Phase 57 下游反馈增强、质量基建与审计复验**（2026-12-06 登记；5 条主线 / 15 条原子条目；构成对账 4 + 4 + 4 + 2 + 1 = 15；**13 / 15 已交付**；本轮不发布 `1.7.0`，`latest` 维持 `1.6.0`）。范围与验收口径见 [Phase 57 登记批次](../design/governance/2026-12-06-phase57-registration.md) §1 / §2；评估见 [第四十一轮范围评估](../design/governance/2026-12-06-next-stage-scope-evaluation-41.md)。

### 阶段进度

| 大条目 | 小条目 | 状态 | 提交 | 审计 | 容量 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| M1 DataTable 下游反馈 | 4 / 4 | 已完成 | 3e947fff · 800613f8 · 2b5a30de · 9fbba548 | 均 Pass（R1–R4） | 4 → 4 |
| M2 Avatar / FormItem 反馈 | 4 / 4 | 已完成 | 3ed9c030 · 7b2b333e · 6386d315 · 323d0f84 | Pass | 4 → 4 |
| M3 依赖与回归基建 | 3 / 4 | 进行中（M3-3 待授权） | f9ad94db · 36b7c802 · b8e6b824 | Pass | 4 → 3 |
| M4 审计复验 | 2 / 2 | 已完成 | a12025f0 | R5 Pass | 2 → 2 |
| M5 阶段收口 | 0 / 1 | 未开始 | — | 待执行 | 1 → 0 |

## Phase 57 原子条目

| 编号 | 主线 | 条目 | 验收状态 |
| :--- | :--- | :--- | :--- |
| M1-1 | M1 DataTable 下游反馈 | DataTable `manualSorting` 透传 | 已完成（3e947fff） |
| M1-2 | M1 DataTable 下游反馈 | DataTable `#header` / `#footer` 插槽 | 已完成（800613f8） |
| M1-3 | M1 DataTable 下游反馈 | DataTable 选择列宽度钩子 | 已完成（2b5a30de） |
| M1-4 | M1 DataTable 下游反馈 | DataTable 列 `minWidth` 契约 | 已完成（9fbba548） |
| M2-1 | M2 Avatar / FormItem 反馈 | Avatar `xlarge` 档位 | 已完成（3ed9c030） |
| M2-2 | M2 Avatar / FormItem 反馈 | Avatar 图片 attrs 透传 | 已完成（7b2b333e） |
| M2-3 | M2 Avatar / FormItem 反馈 | FormItem `required` / `aria-required` slot props | 已完成（6386d315） |
| M2-4 | M2 Avatar / FormItem 反馈 | FormItem label 点击聚焦 | 已完成（323d0f84） |
| M3-1 | M3 依赖与回归基建 | `glob` / `minimatch` 告警研判 | 已完成（f9ad94db） |
| M3-2 | M3 依赖与回归基建 | `commitizen` 6 升级 | 已完成（36b7c802；实际 6.0.0，见 M3-2 记录） |
| M3-3 | M3 依赖与回归基建 | 周回归 E2E build 前置 | 阻塞（需 `.github/workflows/*` 修改授权） |
| M3-4 | M3 依赖与回归基建 | VirtualList 视觉基线 | 已完成（b8e6b824） |
| M4-1 | M4 审计复验 | UI 审计复验与发版门禁解除 | 已完成（a12025f0；5 项 findings verified） |
| M4-2 | M4 审计复验 | 安全审计基线 | 已完成（a12025f0；pass，critical/high 0） |
| M5-1 | M5 阶段收口 | 阶段收口与第 62 轮门槛复核 | 阻塞（依赖 M3-3 交付） |

## 未完成项汇总

> 本节仅为**状态指针**，用于跨阶段可见性，不构成条目登记、不构成启动授权。条件触发候选、已发布版本、长期任务与归档遗留均以各自单一载体为准，本节不再复写。

- **发布**：`1.6.0` 已发布（`latest`）；发版门禁已于 2026-12-06 由 M4-1 解除（`check:audit-gate` 通过），`1.7.0` 按下一发布窗口由用户决定。
- **真机验收**：iOS `dvh` 真实收缩、触摸滚动惯性、OTP 自动填充、触摸拖拽仍无真机执行；`PinchZoom` 实现后需补真机手感核验，等待设备或真机反馈（候选与触发条件见 [Backlog](./backlog.md) §1.5）。
- **下游复验**：`1.6.0` 发布后 `caomei-auth` / `dependfix` typecheck·build 通过（关键流 / 视觉未配置）；`momei` 移动端编辑器因未传可选 peer `kernel` 失败，需在下游接入 `kernel` 后重跑复验（本仓不修改下游仓库）。详见[下游复验记录](../design/governance/2026-12-05-phase56-m1-4-downstream-reverification.md)。
- **caomei-todo 下游同步**：其 `00-charter.md` / `AGENTS.md` / `02-architecture.md` 仍写「手势上游非目标」，需在 caomei-todo 侧开条目同步（本仓不修改下游仓库）。
- **移动端组件扩充**：`Signature` / `IndexBar` / `Calendar` 事件视图 / `SwipeNavigate` 维持条件触发；下一决策点 = `caomei-todo` 进入开发并产生页面级需求（候选与触发条件见 [Backlog](./backlog.md) §1.5）。
