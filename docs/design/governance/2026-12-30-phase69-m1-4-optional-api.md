# Phase 69 M1-4：可选 API 六项复核（1.9.1 后）

- **时间**：2026-12-30（只读复核 19:00–19:10 +08）
- **条目**：Phase 69 M1-4（N9 / N4 / N10 / N11 / N2 / N3 在 7 家升级 1.9.1 后的需求复核）
- **输入**：[Phase 69 登记批次](./2026-12-30-phase69-registration.md) §2；[Phase 68 M2-1 判定表](./2026-12-26-phase68-m2-1-optional-api-decision.md)；[M1-1 回收记录](./2026-12-30-phase69-m1-1-downstream-feedback.md)；7 家下游源码与升级记录
- **边界**：只读复核；**不实现 API、不改公共 API / 组件 / 样式 / 文档站 API、不改 Backlog 裁决 / 状态、不改下游仓库**；未触发 `workflow_dispatch`、未发布、未 push

## 1. 1.9.1 后复核表

| 候选 | 7 家下游证据（2026-12-30 只读复核） | 明确 API 请求 | 判定 |
| :--- | :--- | :-: | :--- |
| **N9** `DataTable` 受控 selection 可选 API（`selectionKey` / helper） | 4 家使用受控 selection：`caomei-auth`（`pages/admin/users.vue:279,351-368` `mergePageSelection` + `selectedIds`）、`dependfix`（`apps/platform/app/pages/repos/index.vue:100` `remapSelectionById`）、`rss-impact-next`（`pages/articles.vue:81,217,423` `selectedIds`，`:319` `v-model:selection`）、`momei`（`components/admin/ai/task-list.vue:58` `v-model:selection`）；2 家本地 id 重映射 helper；1.9.1 release notes 无新增公共 API | **0 家新增请求**（Phase 68 记录亦无） | **留 Backlog**；不实现 API |
| **N4** `ProgressSpinner` 任意数值 / CSS 长度 `size` | 3 家使用文档化 CSS 变量：`afdian-linker` 7 处（`--caomei-progress-spinner-size`，含 `plans.vue:765` 16px）、`momei` 2 处（`step-health-check.vue:148` 50px、`link-governance.scss:142` 2.5rem）、`dependfix` 1 处（`pages/index.vue:58` 40px） | **0 家新增请求**（CSS 变量已满足） | **留 Backlog**；不实现 API |
| **N10** `Dialog` `busy` prop | 仅 `local-super-agent`：4 个提交态 Dialog 已按 Phase 67 M2-4 recipe 迁移为 `:closable` / `:close-on-overlay` / `:close-on-esc` 绑定 `!submitting`；`project-sync-dialog` 的 `busyAction` 为既有本地处理；其余 6 家无请求 | **0 家新增请求**（仅 1 家既有使用） | **留 Backlog**；recipe 已覆盖 |
| **N11** `Toast` `dedupeKey` / `update` API | 仅 `local-super-agent`：`app/utils/error-toast.ts:27` 保留 300ms 本地去重并注明 1.9.1 仍无 `dedupeKey` / `update`；其余 6 家为常规 `useToast` | **0 家新增请求**（仅 1 家既有使用） | **留 Backlog**；recipe 已覆盖 |
| **N2** `Switch` `loading` | 仅 `afdian-linker`：`pages/admin/plans.vue:111-121` `:disabled` + 同格 `CaomeiProgressSpinner` + `.switch-spinner` 绕行；其余 6 家无请求 | **0 家新增请求**（仅 1 家既有绕行） | **留 Backlog**；不实现 API |
| **N3** `Textarea` / `Input` `showCount` | 仅 `afdian-linker`：`pages/checkout.vue:108,112-114`（区段 `102-115`）`maxlength="200"` + 手动 `.remark-count`；其余 6 家无请求 | **0 家新增请求**（仅 1 家既有绕行） | **留 Backlog**；不实现 API |

## 2. 复核结论

- **仍无一项达到「≥2 家明确 API 请求」**：1.9.1 发布了 DataTable 非受控分页回写修复与 Button reduced-motion 加载指示，未新增公共 API；7 家下游 1.9.1 升级记录与 2026-12-26 至 12-30 的提交未提出新的 caomei-ui 公共 API 请求。
- **6 项全部维持 Backlog（延后裁决不变），不实现任何 API**；现有 workaround / CSS 变量 / Phase 67 recipe 继续可用。后续重新评估触发条件：出现第 3 家下游复写同一能力、或 ≥2 家下游明确提出 API 需求、或用户明确指定某项进入 API 设计；届时另列 API 设计、兼容与验收，不在本阶段启动。
- 本轮未修改 `docs/plan/backlog.md`（裁决 / 状态均未变），未修改公共 API / 组件 / 样式 / 运行时；未修改下游仓库；未触发 `workflow_dispatch`、未发布、未 push。
- 批次文档门禁与独立 Review Gate 工件见 `artifacts/review-gate/2026-12-30-phase69-evaluation-review.md`（结论以工件为准）。
