# Phase 68 M2-1：可选 API 多仓判定表与 D2 条件记录

- **时间**：2026-12-26（只读复核 14:16–14:20 +08）
- **条目**：Phase 68 M2-1（N9 / N4 / N10 / N11 / N2 / N3 可选 API 多仓判定表 + D2 条件项记录）
- **输入**：[Phase 68 登记批次](./2026-12-25-phase68-registration.md) §2；[2026-12-25 方案 B 预评估](../../plan/drafts/2026-12-25-round2-plan-b-preassessment.md) §4 / §5；[Phase 68 M1-2 记录](./2026-12-26-phase68-m1-2-downstream-feedback.md)
- **边界**：只读 7 家下游源码 / 文档 + 本仓既有预评估；**不实现 API、不改公共 API / 组件 / 样式**、不改下游仓库、不触发 dispatch、不发布、未 push；不改变 Backlog 候选的「延后」裁决

## 1. 可选 API 多仓判定表（2026-12-26 复核）

> 判定标准：≥2 家下游明确请求新 API / 多仓复写成本，对比现有 workaround 与 Phase 67 文档 recipe 覆盖度、最小 API 设计风险。7 家下游为 §M1-2 快照所列（3 家 1.9.0 / 3 家 1.8.0 / `local-super-agent` 1.7.0）。

| 候选 | 7 家下游证据（2026-12-26 复核） | 现有 workaround / recipe | 是否 ≥2 家或明确需求 | 最小 API 设计 / 风险 | 判定 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **N9** `DataTable` 受控 selection 可选 API（`selectionKey` / helper） | 4 家使用受控 selection：`caomei-auth`（`pages/admin/users.vue:118-132,350-368`，`mergePageSelection` + `visibleSelection` 按 id）；`dependfix`（`apps/platform/app/pages/repos/index.vue:100,429-439`，`remapSelectionById`）；`rss-impact-next`（`pages/articles.vue:53,81,119,319,329`，`selectedIds` 按 id，加载后重置 `selected`）；`momei`（`components/admin/ai/task-list.vue:58,68,220`，`v-model:selection`） | 2 家已各自写 id 重映射 helper；rss / momei 可接受本地语义；Phase 67 M2-3 已交付 `rowKey` + 父级重映射 recipe | **无明确 API 请求**（0 家要求新增 props / helper） | `selectionKey?: keyof T \| ((row: T) => PropertyKey)` 或 `remapSelectionByKey` helper；风险：改动 `DataTable` 受控选择按对象身份匹配的核心语义（`data-table.vue:416-430`），涉及单选 / 多选 / 全选、自定义 rowKey、SSR、类型与既有测试面 | **留 Backlog**（不实现；后续出现第 3 家复写或用户明确要求再评估） |
| **N4** `ProgressSpinner` 任意数值 / CSS 长度 `size` | 3 家使用 CSS 变量：`afdian-linker` 7 处（`layouts/blank.vue:47`、`layouts/default.vue:374`、`pages/oauth-callback.vue:124`、`pages/profile.vue:501`、`pages/auth0-callback.vue:131`、`pages/orders/[id].vue:216`、`pages/admin/plans.vue:765`）、`momei` 2 处（`components/installation/step-health-check.vue:148` 50px、`pages/admin/migrations/link-governance.scss:143` 2.5rem）、`dependfix` 1 处（`apps/platform/app/pages/index.vue:58` 40px） | `--caomei-progress-spinner-size` / `-stroke` 根作用域覆盖已满足 3 家用法；Phase 67 M2-2 已交付文档示例；内置 `size` 档位可用 | **无 ≥2 家 API 需求**（仅 afdian 历史 64/128，已被 CSS 变量覆盖） | 放宽 `size` 为 `number \| CSS length`；风险：props 类型 / 默认值、`stroke` 比例、视觉基线、与 CSS 变量优先级；收益低 | **留**（不新增 API；CSS 变量与文档已覆盖） |
| **N10** `Dialog` `busy` prop | 仅 `local-super-agent`：4 个 Dialog 本地 `submitting` + 按钮 disabled / loading（`app/components/batch-preview-dialog.vue`、`github-import-dialog.vue`、`project-create-dialog.vue`、`project-publish-dialog.vue`）；其余 6 家无请求 | Phase 67 M2-4 已交付 `submitting` 绑定 `closable` / `closeOnOverlay` / `closeOnEsc` recipe；`local-super-agent` 仍 1.7.0 未迁 | 仅 1 家、无新增请求 | `busy?: boolean` 统一阻止关闭 / Esc / 遮罩并暴露 `aria-busy`；风险：与既有 `closable` 等默认值 / 受控关闭语义 / 焦点管理交互，多仓默认行为需评审 | **留**（保持 Backlog；recipe 已覆盖） |
| **N11** `Toast` `dedupeKey` / `update` API | 仅 `local-super-agent`：`app/utils/error-toast.ts:26` 300ms 去重 + `app/composables/use-console-error-toast.ts:12`；`app/assets/css/main.css:94-115` ≤900px 左上定位；其余 6 家仅常规 `useToast` | Phase 67 M2-4 已交付本地去重与窄屏定位 recipe；现有 `show / dismiss / clear` 可继续使用 | 仅 1 家、无新增请求 | `dedupeKey?: string` + `toast.update(id, patch)`；风险：去重时机 / 同 key 不同 tone、自动关闭计时、幂等 dismiss、多 Provider 实例与既有 id 语义 | **留**（保持 Backlog；recipe 已覆盖） |
| **N2** `Switch` `loading` | 仅 `afdian-linker`：`pages/admin/plans.vue:109-121` 用 `:disabled="Boolean(row._enabling)"` + 同格 `CaomeiProgressSpinner size="sm"`（`switch-spinner` 16px）绕行；其余 6 家无需求 | `disabled` + 同格 spinner 已可用；文档无专门示例 | 仅 1 家、无新增请求 | `loading?: boolean` 禁用交互、`aria-busy`、显示指示器且不触发 `change`；风险：与 `aria-checked` / 可访问名、`change` 抑制、触控密度 | **留**（保持 Backlog 观察；单仓、低价值） |
| **N3** `Textarea` / `Input` `showCount` | 仅 `afdian-linker`：`pages/checkout.vue:102-112` `maxlength="200"` + 手动 `.remark-count`；`pages/admin/plans.vue:375-382` 描述文本域无上限；其余 6 家无需求 | 原生 `maxlength` 已透传，手动计数可行；a11y 播报策略（`aria-live` / `aria-describedby`）未定 | 仅 1 家、无新增请求 | `showCount?: boolean` + `maxlength` 计数；风险：超限输入策略、计数字样布局 / i18n、disabled / readonly / 无上限、屏幕阅读器播报 | **留**（保持 Backlog 观察；单仓、低价值） |

- **汇总**：6 项中 **0 项达到「≥2 家明确请求新 API」**；N9（2 家本地 id 重映射）、N4（3 家使用 CSS 变量）均无新 API 请求；N10 / N11 / N2 / N3 均仅 1 家且有本地绕行或 Phase 67 recipe。**6 项全部继续留 Backlog（「延后」不变），不实现任何 API；N2 / N3 / N4 / N9 / N10 / N11 候选裁决无变更。**
- **可选边界**：方案 B 可选 M1-4（下游候选池同步）未纳入本次授权；`Drawer` 视觉盒条件项未触发（维持条件项）；均不因本判定表启动。

## 2. D2 条件项记录（`Select` / `DatePicker` 面板 `visualViewport` 重定位）

- 7 家下游本轮只读复核未发现新的页面级 / 真机反馈要求 caomei-ui 面板 `visualViewport` 重定位；`caomei-todo` 的 `plugins/viewport.client.ts` 与其移动端审计是下游自身实现，不是对 caomei-ui 面板能力的新需求。
- 维持 [Backlog §1.5](../../plan/backlog.md) 条件项（触发条件 = 真机反馈或页面级证据），不纳入 Phase 68、不启动实现。

## 3. 同步与验证

- 同步 `docs/plan/backlog.md` 6 项可选 API 行与 §1.5 D2 行的 2026-12-26 复核记录（仅追加判定表落档，**不改变候选项「延后」裁决**）；`docs/plan/todo.md` 回填 M2-1 已交付、M2 主线 1 / 1 已闭环（Phase 68 全部 4 原子已交付）；`docs/design/governance/index.md` 登记本记录。
- 未修改公共 API / 组件 / 样式 / 运行时代码 / 下游仓库，未触发 `workflow_dispatch`，未发布、未 push。
- `lint-md`、`check-docs-table-columns`、`check-governance-records`、`check-stage-counts`、`check-stage-progress`、`check-planning-numbers`、`git diff --cached --check`、`check-staging-hygiene`、`docs:check`、`governance:check` 通过；独立 Review Gate 见 `artifacts/review-gate/2026-12-26-phase68-m2-1-review.md`。

## 4. Review Gate

独立 Review Gate（只读 / 判定表证据 / 不变更 API）：见 `artifacts/review-gate/2026-12-26-phase68-m2-1-review.md`（结论以工件为准）。

## 5. 提交与载体

- 本条目独立本地中文 Conventional Commit（未 push）；同步 `docs/design/governance/index.md`、`docs/plan/backlog.md`、`docs/plan/todo.md`。
