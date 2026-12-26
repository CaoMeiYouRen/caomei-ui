# Phase 68 M1-2：7 家下游升级反馈回收与快照同步

- **时间**：2026-12-26（只读快照 14:16–14:20 +08；条目登记日 2026-12-25）
- **条目**：Phase 68 M1-2（7 家下游版本 / HEAD / 工作区 / 升级状态与 workaround 残留回收）
- **输入**：[Phase 68 登记批次](./2026-12-25-phase68-registration.md) §2；[2026-12-25 方案 B 预评估](../../plan/drafts/2026-12-25-round2-plan-b-preassessment.md) §3；[Phase 68 M1-1 记录](./2026-12-25-phase68-m1-1-downstream-compat.md)
- **边界**：只读 `git status` / `git log` / `package.json` / `pnpm-lock.yaml` / 下游文档与源码行；**未修改下游仓库**、未执行下游测试 / 构建、未触发 `workflow_dispatch`、未发布、未 push；工作区脏仅作时点观察、不作验收证据

## 1. 七家下游 2026-12-26 只读快照

| 下游 | HEAD（时间）/ 工作区 | `caomei-ui` 版本（lock） | 升级 / 推进状态 | workaround 与上游相关项 |
| :--- | :--- | :--- | :--- | :--- |
| `caomei-auth` | `33688986`（12-26 12:11）；工作区干净 | `1.9.0`（lock `1.9.0`） | 仍 1.9.0；新增 `chore(deps): 升级 axios 修复 allowAbsoluteUrls 绕过告警`（`33688986`，下游自身依赖维护）；此前 UI-03 修复 / 550 条视觉通过结论保持；无新增上游缺陷 | `components/admin/oauth/create-application-dialog.vue:412-413` 仍有 `--caomei-select-max-width: none` / `--caomei-multi-select-max-width: none`；`dialog-layers.ts` 显式 1003/1005 按契约保留 |
| `momei` | `764fb9e1`（12-24 18:05）；工作区干净 | `^1.8.0`（lock `1.8.0`） | 仍 1.8.0，未升级 1.9.0（下一阶段候选 H 仍待用户选定）；无新增上游缺陷 | `pages/admin/migrations/link-governance.scss:59-64` 的 `--caomei-select-max-width: 100%` / `--caomei-multi-select-max-width: 100%` 仍在；`components/installation/step-health-check.vue:148`（50px）与 `link-governance.scss:143`（2.5rem）使用 `--caomei-progress-spinner-size` |
| `dependfix` | `bd396d06`（12-26 13:12）；工作区干净 | `1.8.0`（lock `1.8.0`；`apps/platform`） | 仍 1.8.0，未升 1.9.0；2026-12-26 定时巡检记录与平台运行时解析 / 持久化运行（`254ea945` 等）为下游自身推进；无新增上游缺陷 | `apps/platform/app/assets/styles/_caomei-tokens.scss:36,44` 双 max-width `none`、`pr-checks.vue:644-645` / `alerts.vue:638-654` `:deep` 覆盖仍在；`apps/platform/app/pages/index.vue:58` `--caomei-progress-spinner-size: 40px`；`pages/repos/index.vue:100` `remapSelectionById` |
| `caomei-todo` | `625ae7f`（12-25 23:17）；工作区干净 | `^1.8.0`（lock `1.8.0`） | 仍 1.8.0；M9 已归档（10/10），**M10 实例维护者 CLI 与测试基建进行中（1 / 6；M10.1.1 只读盘点与安全确认契约已完成，`625ae7f`）**；Drawer K1 观察仍 `deferred`；无新增上游缺陷 | B10 全屏 Dialog 升级 1.9 后可用 `maximizable`；B41 hydration / B03 真机等维持下游 backlog；`components/task-detail-view.vue` 的 `--caomei-select-max-width: none` 待升级复核；已登记 Compat（M1-1 最低面，未真实 run） |
| `afdian-linker` | `7c02296`（12-25 21:05）；工作区干净（此前的认证页 / 视觉基线 / 审计截图在途改动已提交） | `^1.9.0`（lock `1.9.0`） | 仍 1.9.0；T1–T4 全部完成（T4a–T4d 收口）；认证页紧凑 / 暗色背景修复与 UI 审计截图提交（`01fff07` / `0b05ace` / `5261f0b` / `a9a95d3` / `7c02296`）；无新增上游缺陷 | `pages/admin/plans.vue:109-121` Switch `:disabled` + 同格 `CaomeiProgressSpinner size="sm"`（`switch-spinner` 16px）；`pages/checkout.vue:102-112` Textarea `maxlength="200"` + 手动 `.remark-count`；`pages/admin/plans.vue:780` `--caomei-select-max-width: 100%`；`--caomei-progress-spinner-size` 7 处；已登记 Compat（M1-1 最低面，未真实 run） |
| `rss-impact-next` | `c73788f`（12-25 02:35）；工作区干净 | `1.9.0`（lock `1.9.0`） | 仍 1.9.0；阶段 3（3S-A、3S-B、3A、3B、3C、3D）全部完成（2026-12-25；发布授权待用户确认），阶段 4 未启动；无新增上游缺陷、无上游 workaround | `components/custom-queries/custom-query-form-drawer.vue:166,180`、`components/feeds/feed-form-drawer.vue:176,192,208`、`pages/admin/users.vue:491` 为业务性 `--caomei-select-max-width: none` 宽度覆盖，非缺陷；已登记 Compat（M1-1 最低面，未真实 run） |
| `local-super-agent` | `42de157`（12-26 13:27）；工作区干净；**无 git remote** | `^1.7.0`（lock `1.7.0`） | 仍 1.7.0，未做 1.8 / 1.9 升级；Phase F 推进中（F3 / F4-A / F4-B / GH-1 只读切片于 2026-12-25~26 完成）；正式下游身份 / remote 未确认，**无法进入上游 Compat**；无新增上游缺陷 | Toast 300ms 本地去重（`app/utils/error-toast.ts:26`、`app/composables/use-console-error-toast.ts:12`）+ ≤900px 左上定位 CSS（`app/assets/css/main.css:94-115`）仍在；4 个 Dialog（`batch-preview-dialog.vue` / `github-import-dialog.vue` / `project-create-dialog.vue` / `project-publish-dialog.vue`）用本地 `submitting`；`docs/plan/backlog.md:161` 的 caomei-ui 会话看门狗条目为 Gateway 缺陷、非组件库缺陷 |

## 2. 与 2026-12-24 / 12-25 快照的变化与分类

- **已升级 1.9.0（3 家）**：`caomei-auth`（本轮 axios 安全升级，无上游反馈）、`afdian-linker`（T4 收口、认证页审计截图已提交、工作区由脏转净）、`rss-impact-next`（阶段 3 全部完成）——无新增上游缺陷。
- **仍 1.8.0（3 家）**：`momei`（候选 H 待选）、`dependfix`（下游自身功能 / 巡检推进）、`caomei-todo`（M9 归档、M10 1/6 进行中）——属**下游未升级，不是上游真实缺口**；workaround 在 1.9 升级后可收敛。
- **仍 1.7.0（1 家）**：`local-super-agent`（无 remote、Phase F 推进、workaround 未迁）——身份 / 升级阻碍属 M1-3 只读确认（后续交付批次）。
- **工作区**：本次只读时点 7 家均干净（此前 12-25 快照的 `caomei-todo` / `afdian-linker` / `dependfix` / `local-super-agent` 在途改动均已各自提交）；下游会继续移动，后续以最新 SHA 复核。
- **无新增已确认上游缺陷**；`rss-impact-next` / `afdian-linker` 已登记 Downstream Compat 最低面（M1-1），真实 run 留待用户授权 dispatch 或未来发布。

## 3. 同步与验证

- 同步 `docs/plan/backlog.md` §1.8 六行至 2026-12-26 快照；`docs/plan/todo.md` 回填 M1-2 已交付 / M1 进度 2 / 3（M1-3、M2-1 未开始）。
- `lint-md`、`check-docs-table-columns`、`check-governance-records`、`check-stage-counts`、`check-stage-progress`、`check-planning-numbers`、`git diff --cached --check`、`check-staging-hygiene` 通过；独立 Review Gate 见工件 `artifacts/review-gate/2026-12-26-phase68-m1-2-review.md`。
- 未修改下游仓库、未触发 dispatch、未发布、未 push。

## 4. Review Gate

独立 Review Gate（含只读 / 证据一致性）：见 `artifacts/review-gate/2026-12-26-phase68-m1-2-review.md`（结论以工件为准）。

## 5. 提交与载体

- 本条目独立本地中文 Conventional Commit（未 push）；同步 `docs/design/governance/index.md`、`docs/plan/backlog.md`、`docs/plan/todo.md`。
