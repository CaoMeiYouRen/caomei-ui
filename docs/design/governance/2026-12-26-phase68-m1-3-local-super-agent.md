# Phase 68 M1-3：local-super-agent 身份与 1.8/1.9 升级只读确认

- **时间**：2026-12-26（只读快照 14:16–14:20 +08）
- **条目**：Phase 68 M1-3（`local-super-agent` 正式下游身份 / remote / 1.8、1.9 升级阻碍与 workaround 迁移点只读确认）
- **输入**：[Phase 68 登记批次](./2026-12-25-phase68-registration.md) §2；[2026-12-25 方案 B 预评估](../../plan/drafts/2026-12-25-round2-plan-b-preassessment.md) §1 / §3；[Phase 68 M1-2 记录](./2026-12-26-phase68-m1-2-downstream-feedback.md)
- **边界**：只读 `git remote` / `git log` / `git status` / `package.json` / 源码行 / 下游规划文档；**未修改下游仓库**、未执行下游测试 / 构建 / 重启、未触发 `workflow_dispatch`、未发布、未 push；不读取真实 token / secret

## 1. 身份、remote 与版本事实

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 仓库 / 远端 | 本地仓库 `local-super-agent`；**无 git remote**（`git remote -v` 为空）；分支 `master` | 2026-12-26 只读核对；HEAD `42de157`（2026-12-26 13:27），工作区干净 |
| 包管理 / Node | `packageManager: pnpm@11.28.5`；`engines.node >=24`；Nuxt `^4.7.1` | 下游 `package.json` |
| `caomei-ui` 版本 | `^1.7.0`（lock `caomei-ui@1.7.0`），**仍 1.7.0**，未做 1.8 / 1.9 升级 | 下游 `package.json:36`、`pnpm-lock.yaml` |
| 正式下游身份 | **未确认**；无公开远端可供上游 `Downstream Compat` checkout（该工作流要求公开仓库且无需额外凭据） | `.github/workflows/downstream-compat.yml` 文件头；`gh repo view` 不适用（无 remote） |
| 近期推进 | Phase F 推进中；2026-12-25~26 完成 F3 / MS-2、F4-A、F4-B（AUTO-BA1）与 GH-1 只读归一化 / 项目映射（`42de157`） | 下游 `docs/plan/todo.md`、`git log` |

## 2. workaround 现状（1.7.0 既有，仍存）

| 能力 | 现有本地实现 / 位置 | 1.8 / 1.9 与 Phase 67 对应 |
| :--- | :--- | :--- |
| Toast 同文案去重 | `app/utils/error-toast.ts:26` `ERROR_TOAST_DEDUPE_WINDOW_MS = 300`；`app/composables/use-console-error-toast.ts:12` 传入 300ms | Phase 67 M2-4 已交付 300ms 本地去重 recipe；N11 `dedupeKey` / `update` API 未实现（留 Backlog） |
| Toast 移动端定位 | `app/assets/css/main.css:94-115` `.console-toasts` ≤900px 左上定位（`--caomei-toast-offset` 等） | Phase 67 M2-4 已交付窄屏定位 recipe（`--caomei-toast-offset` / `--caomei-toast-width` / 安全区）；N11 API 未实现 |
| Dialog 提交中防误关闭 | 4 个 Dialog 使用本地 `submitting` 约束 + 按钮 disabled / loading：`app/components/batch-preview-dialog.vue`、`github-import-dialog.vue`、`project-create-dialog.vue`、`project-publish-dialog.vue` | Phase 67 M2-4 已交付 `submitting` 绑定 `closable` / `closeOnOverlay` / `closeOnEsc` recipe；N10 `busy` prop 未实现（留 Backlog） |
| 其它 | `docs/plan/backlog.md:161` 的「caomei-ui 会话因扩展预算耗尽停止响应」记录的是 Gateway `running` 状态 / 并发槽看门狗缺陷，**不是 caomei-ui 组件库缺陷** | 下游 backlog 行；不计入上游缺陷或兼容缺口 |

## 3. 1.8 / 1.9 升级只读评估

- **可迁移点**：升级到 1.8 / 1.9 后，上述 3 类 workaround 可分别按 Phase 67 M2-4 中英 recipe 收敛（Toast 去重与窄屏定位、Dialog `submitting` 绑定），无需等待 N10 / N11 可选 API；如后续有主题 / 样式覆盖诉求，可按 1.9.0 样式覆盖契约（`html:root` / `.dark` / token 层级）与 `overriding-styles` 中英文档迁移。
- **阻碍**：
  1. **无 remote / 正式下游身份未确认**：不能进入上游 `Downstream Compat` 矩阵（工作流要求公开仓库 checkout），也没有可供追踪的远端基线；是否作为正式下游纳入需用户 / 下游侧确认。
  2. **未排升级窗口**：下游当前在 Phase F / GH-1 等自身推进中，1.7.0 → 1.9.0 跨两个 minor，需要自身回归（Toast / Dialog 交互、控制台页面视觉、依赖与 Node 版本）后才可声明升级完成。
  3. **workaround 迁移验证**：本地 300ms 去重、≤900px 定位与 4 个 Dialog `submitting` 行为在 1.7.0 下成立，迁到 1.9 recipe 后需回归确认无重复提示 / 关闭行为 / 布局回归。
  4. **非阻塞项**：N10 / N11 / N9 / N4 / N2 / N3 可选 API 全部继续留 Backlog（0 项达到 ≥2 家明确需求，不实现）；`local-super-agent` Node `>=24` 满足 caomei-ui 1.9 的 `engines.node ^22.13.0 || >=24` 要求，无版本硬阻塞。
- **结论**：`local-super-agent` 维持 **Backlog §1.8 观察**，**不纳入 Downstream Compat**、不修改下游、不代升级；正式身份 / remote / 升级窗口待用户确认。本条为 Phase 68 M1-3 的只读结论交付，不产生代码或下游改动。

## 4. 同步与验证

- 同步 `docs/plan/backlog.md` §1.8 `local-super-agent` 行（链接本记录）；`docs/plan/todo.md` 回填 M1-3 已交付、M1 主线 3 / 3 已闭环（M2-1 未开始）；`docs/design/governance/index.md` 登记本记录。
- `lint-md`、`check-docs-table-columns`、`check-governance-records`、`check-stage-counts`、`check-stage-progress`、`check-planning-numbers`、`git diff --cached --check`、`check-staging-hygiene`、`docs:check`、`governance:check` 通过；独立 Review Gate 见工件 `artifacts/review-gate/2026-12-26-phase68-m1-3-review.md`。
- 未修改下游仓库、未触发 `workflow_dispatch`、未发布、未 push。

## 5. Review Gate

独立 Review Gate（含只读 / 证据一致性）：见 `artifacts/review-gate/2026-12-26-phase68-m1-3-review.md`（结论以工件为准）。

## 6. 提交与载体

- 本条目独立本地中文 Conventional Commit（未 push）；同步 `docs/design/governance/index.md`、`docs/plan/backlog.md`、`docs/plan/todo.md`。
