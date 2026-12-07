# Phase 57 归档批次（2026-12-07）

- 时间：2026-12-07；Phase 57（下游反馈增强、质量基建与审计复验）完成并归档。
- 授权：用户 2026-12-06 决策 D1 = C / D2 = DataTable 三项 / D3 = 五项附加小项 / D4 = 只做审计复验、不发布 `1.7.0`；2026-12-07 用户裁定「现在归档（阶段登记前）」。
- 范围与验收口径见 [Phase 57 登记批次](./2026-12-06-phase57-registration.md) §1 / §2；评估见 [第四十一轮范围评估](./2026-12-06-next-stage-scope-evaluation-41.md)。

## 1. 交付内容

**5 条主线 / 15 条原子条目全部交付（15 / 15）**，本阶段不发布，`latest` 维持 `1.6.0`。

| 主线 | 条目 | 提交 |
| :--- | :--- | :--- |
| M1 DataTable | `manualSorting` / 表级 `#header`·`#footer` / `selectionColumnWidth` / 列 `minWidth` | `3e947fff` / `800613f8` / `2b5a30de` / `9fbba548` |
| M2 Avatar·FormItem | `xlarge` / 图片 attrs / `required`·`aria-required` slot props / label 聚焦 | `3ed9c030` / `7b2b333e` / `6386d315` / `323d0f84` |
| M3 依赖与回归基建 | `glob`·`minimatch` 研判 / `commitizen` 6 / 周回归 build 前置 / VirtualList 视觉基线 | `f9ad94db` / `36b7c802` / `7d2f6387` / `b8e6b824` |
| M4 审计复验 | UI 5 项 findings 转 verified / 首次安全基线 | `a12025f0` |
| M5 收口 | 状态同步 / 归档 | `e0152307` / 本记录 |

- 阶段外同日修复：列表/菜单 hover 与选中高亮（`497cf0a2`，PR #116）；SEC-B01 `.env` 忽略与 `ws` 重锁（`220c4263`）。
- 发布状态：**未发布 `1.7.0`**；`latest` = `1.6.0`。

## 2. 质量门

- `lint:check` / `typecheck` / `build` → 0；`data-table` 9 文件、`avatar` 22、`form` 38 例通过。
- 视觉 61 / 61；定向 E2E 45；`mobile-perf` 本地与 CI 3 / 3；`capture:styles` 398 项 0 差异。
- `pnpm check:audit-gate` 通过（发布阻断项 0）；`pnpm check:security-alerts` 0 critical / high；`pnpm audit` 0（`ws` 已重锁 8.23.1）。
- 周回归 `47676764312` 全绿（Core Regression / Security Audit / E2E）。

## 3. Review Gate

逐条取得 Pass。轮次：M1-1 R2、M1-2 R2、M1-3 R1、M1-4 R4、M2-1 R1、M2-2 R2、M2-3 R2、M2-4 R2、M3-1 R2、M3-2 R3、M3-3 R1、M3-4 R2、M4-1/R2 合并审查 R5。首轮 blocker 1–2 项、warning 3–5 项，全部在后续轮次关闭；证据计数随条目记录（`artifacts/review-gate/` 为本地 gitignored 快照，结论与计数已回填各条记录）。

## 4. 长期任务（第 62 轮）

- 代码复用治理与样式重复收敛：`useLabelAttrs` 23 / `labelAttrs` 21 / 模板级 4 / 继承契约 15 / 含内联同名字段 67 / `useFocusControl` 4 / `useAttrs()` 20，与第 61 轮一致；**新发现** hover / 选中混色在 9 个组件重复，按「同一视觉效果 ≥3 处且可归纳语义 token」登记为下一阶段候选（`--caomei-color-bg-hover` 收敛），本轮不实现。
- 安全与 UI 审计：UI `2026-12-06 standard pass`（5 findings verified）；安全基线 `deep pass`。详见 [长期任务](../../plan/recurring.md) §2.3。

## 5. 回扫口径

- 机检：`check:governance-records` / `check:planning-numbers` / `check:stage-progress` / `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `docs:check` / `governance:check`。
- 人工面：`todo.md`（无进行中阶段）/ `roadmap.md`（§1 当前态、Phase 57 行与 §5 归档索引）/ `todo-archive.md`（Phase 57 入窗、Phase 52 迁出、窗口口径）/ `archive/index.md`（phase-52 行 + 迁移日志）/ `governance/index.md`（本记录）/ `recurring.md`（第 62 轮）/ `.session`。历史治理记录按既有边界不回改。

## 6. 未覆盖边界与遗留

- 不发布 `1.7.0`；M4-1 未重跑 40 组件 full matrix（Prop 级项以单测为边界）。
- `mobile-perf` 首次在 CI 真跑，读数对共享 runner 敏感。
- SEC-B02 ~ B05、组件缺口复盘、DataTable 剩余两项进入下一阶段评估 / Backlog；`momei` 仍需补可选 peer `kernel`。
