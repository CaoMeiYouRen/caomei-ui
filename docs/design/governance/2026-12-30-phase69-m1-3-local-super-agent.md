# Phase 69 M1-3：local-super-agent 边界 / 身份 / remote 与 1.9.1 后状态观察

- **时间**：2026-12-30（只读快照 19:09 +08）
- **条目**：Phase 69 M1-3（`local-super-agent` 正式下游身份 / remote / 1.9.1 后 workaround 与运行状态只读观察）
- **输入**：[Phase 69 登记批次](./2026-12-30-phase69-registration.md) §2；[M1-1 回收记录](./2026-12-30-phase69-m1-1-downstream-feedback.md)；[Phase 68 M1-3 记录](./2026-12-26-phase68-m1-3-local-super-agent.md)
- **边界**：只读 `git remote` / `git status` / `git log` / `package.json` / 下游规划与源码；未修改下游、未执行下游测试 / 构建 / 重启、未读取真实 token / secret、未触发 `workflow_dispatch`、未发布、未 push

## 1. 身份、remote 与版本事实

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 仓库 / 远端 | 本地 `local-super-agent`，分支 `master`，**无 git remote** | `git remote -v` 为空；HEAD `ab3c3c8`；工作区脏 10 项（下游在途改动，仅观察，不作验收证据） |
| 版本 | `package.json` 为 `^1.9.1`，已在 1.9.1；升级提交 `a1bcb68`（依赖 / 适配）、`cfdf926`（测试契约）、`9038502`（文档收口），均 2026-12-26 | 下游 `package.json`、`docs/plan/todo.md` 2026-12-26 段 |
| 正式下游身份 | **未确认**；无公开远端可供上游 `Downstream Compat` checkout（该 workflow 要求公开仓库且无需额外凭据） | `.github/workflows/downstream-compat.yml` 文件头；发布指南 §10「已消费但未接入」仍列 `local-super-agent` |
| 2.0 前置 / 工作状态 | 1.9.1 升级适配已完成并有独立 Review + security-guardian Pass（下游记录）；下游仍有在途控制台 / 会话功能推进（脏工作区），但不影响其已提交 1.9.1 适配记录 | 下游 `docs/plan/todo.md`；只读 `git status` |

## 2. 1.9.1 后 workaround 与残余（只读）

| 项 | 现状 | 结论 / 后续 |
| :--- | :--- | :--- |
| Toast 300ms 本地去重 | `app/utils/error-toast.ts:27` `ERROR_TOAST_DEDUPE_WINDOW_MS = 300` 保留，注释明确 1.9.1 仍无 `dedupeKey` / `update` API | N11 维持 Backlog；不新增 API，不视为阻塞 |
| Toast ≤900px 定位 | 已按 1.9 recipe 迁移（`app/assets/css/main.css:98-111`：`--caomei-toast-width`、`--caomei-safe-area-left`、`column-reverse`），移除本地 `--caomei-toast-z-index: 1100` | recipe 已收敛，保留现状 |
| 4 个提交态 Dialog | `batch-preview-dialog.vue`、`github-import-dialog.vue`、`project-publish-dialog.vue` 等按 recipe 绑定 `closable` / `close-on-overlay` / `close-on-esc` 为 `!props.submitting`；本地 `submitting` 逻辑保留（N10 API 未实现） | recipe 已收敛；`project-sync-dialog` 的 `busyAction` 未改，维持下游既有行为 |
| 运行中 dev 4318 | 升级后旧进程 / 模块缓存未重启，需用户批准重启或重建生产服务才加载 1.9.1 前端 | 下游残余，不属于上游缺陷；本轮不重启不 kill |
| 供应链清理 | `pnpm-workspace.yaml` 中 `minimumReleaseAgeExclude: caomei-ui@1.9.1` 为当日后发布安装所需，待窗口期后移除并复跑 frozen-lockfile | 下游待清理项，记录到观察清单 |
| 视觉 / 浏览器覆盖 | 仓库无视觉像素基线；升级记录覆盖 4 场景 36/36（隔离临时副本 + API mock），未覆盖全部缩放 / Firefox / Safari / 真实旧 DB | 下游残余；不因此纳入上游 Compat |

## 3. 观察结论

- `local-super-agent` 维持 **Backlog §1.8 观察**：**不纳入 Downstream Compat**、不修改下游、不代升级、不新增 API。
- 身份 / remote 未确认前，无法满足 Compat 的公开仓库 checkout 条件；后续只有用户确认正式下游身份并由下游提供可访问的公开 remote 后，才另行评估增补矩阵（仍需独立 Review 与真实 run 授权）。
- 1.9.1 适配已使其 Toast 窄屏定位与 Dialog 提交态 recipe 收敛；剩余项为 N10 / N11 超期 API 的本地绕行、运行进程重启与清理事项，均不构成本阶段阻塞。
- 只读边界：未修改下游、未触发 workflow、未发布、未 push；批次文档门禁与 Review Gate 工件见 `artifacts/review-gate/2026-12-30-phase69-evaluation-review.md`（结论以工件为准）。
