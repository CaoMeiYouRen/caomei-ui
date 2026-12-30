# Phase 69 M2-1：Compat 关键流 / 视觉能力评估与 M2-2 条件结论

- **时间**：2026-12-30（只读评估 19:00–19:15 +08）
- **条目**：Phase 69 M2-1（Compat 关键流与视觉能力逐仓评估）；同时记录 M2-2 条件实施结论
- **输入**：[Phase 69 登记批次](./2026-12-30-phase69-registration.md) §2；[M1-2 Compat 首跑复盘](./2026-12-30-phase69-m1-2-compat-review.md)；`.github/workflows/downstream-compat.yml`、`test/contracts/downstream-compat-matrix.test.ts`、`docs/guide/release.md` §10；下游 `package.json`、Playwright / 视觉脚本与 CI 工作流只读核对
- **边界**：只读评估；**未修改 workflow / 契约测试 / 发布指南 / 下游**；未触发真实 workflow run / `workflow_dispatch`、未发布、未 push；不安装浏览器 / 字体 / 夹具，不读取真实 secret / .env

## 1. 现状基线

- 当前矩阵 6 仓（`dependfix` / `caomei-auth` / `momei` / `caomei-todo` / `rss-impact-next` / `afdian-linker`），最低面为 `typecheck` + `build`；仅 `momei` 声明并执行关键流与视觉回归命令，其余 5 仓两项为空并按未覆盖登记（见 [M1-2 记录](./2026-12-30-phase69-m1-2-compat-review.md)）。
- 工作流受检面要求公开仓库、上游 runner 执行；各仓 `timeout-minutes` 目前为 `dependfix` 30 / `caomei-auth` 60 / `momei` 90 / `caomei-todo` 30 / `rss-impact-next` 30 / `afdian-linker` 30。`local-super-agent` 无 git remote，不在候选内。
- `docs/guide/release.md` §10 与中英文档、契约测试要求「未覆盖 + 风险」与矩阵同步；任何能力变更都需独立 Review（deep + 安全视角）与真实 run 授权。

## 2. 逐仓评估

| 下游 | 现有能力与命令（只读） | 接入关键流 / 视觉所需环境、成本与风险 | 收益 | 本轮结论 |
| :--- | :--- | :--- | :--- | :--- |
| `momei` | 已覆盖：`test:e2e:critical`、`test:visual`；本次 run 两项均执行（约 5m55s） | 既有能力，维持现状即可 | 已是当前唯一完整覆盖仓 | **维持已覆盖，不变更** |
| `caomei-todo` | 有 `test:e2e:smoke`（login / lists / tasks；需 `playwright.e2e.config.ts`）与 `test:visual`（6 视口 × 亮 / 暗、多页面 / 组件；SQLite 夹具 `reset-visual-db` + `create-user`，`pnpm build` + preview；自身 timeout 300s） | 需 Playwright Chromium、`fonts-noto-cjk`、数据夹具脚本、生产 build / preview；当前 30 分钟 job 与 setup 流程不足，需改 workflow、安装依赖 / 字体并建立基线 / 字体环境一致性；移动目标 + 多视口像素基线带来归因与 flaky 风险 | 可覆盖抽屉 / 任务 / 移动壳等真实页面视觉与关键流 | **不接入**；不满足低风险可验证条件 |
| `rss-impact-next` | 有 `test:e2e`（Playwright 37 测试 × 3 视口 = 111 executions；`pnpm build` + 启服务，300s webServer；本地 SQLite + 本地 RSS fixture server）与 `test:a11y` 子集；**无独立 `test:visual`**（视觉仅为截图 / 无溢出断言，无像素基线） | 需 Chromium、构建 + 启动服务、SQLite 迁移 / 临时库、本地 RSS fixture、3 视口运行；需 30 分钟以上预算与上游 workflow 环境；E2E 自带 build 加重耗时，且无像素基线，不能按现有「视觉回归」语义登记 | 关键流覆盖价值较高，但当前无稳定可复用的低耗时子集；视觉语义不足 | **不接入**；不满足低风险可验证条件 |
| `afdian-linker` | `tests/e2e` 为 Vitest 单测（无浏览器关键流脚本）；`test:visual` = `pnpm build` + `scripts/testing/visual-baseline.mjs`，需 Chromium + 固定 Noto Sans CJK / DejaVu 字体，18 用例 × 4 次矩阵（zh / en × light / dark）= 72 基线；`test:a11y` 为独立脚本 | 视觉接入需 Chromium、字体、4 次调用、构建 / 服务启动，预算与时长远超 30 分钟且依赖字体渲染环境；关键流需下游新增浏览器脚本（超出上游只读边界）；易把下游字体 / 环境差异误报为上游回归 | 视觉基线完整，但接入成本 / 风险高；关键流无现成能力 | **不接入**；不满足低风险可验证条件 |
| `caomei-auth` | 无 e2e 脚本；`test:visual` 内部重新安装受下游 `minimumReleaseAge` 限制（刚发布版本被拒），当前关键流 / 视觉均空 | 能力缺失 / 既有阻碍未解除；需要下游先提供可独立运行的脚本与供应链豁免方案 | 暂无可用能力 | **维持未覆盖**；不接入 |
| `dependfix` | 仅有 vitest，无 e2e / 视觉脚本；关键流 / 视觉均空 | 能力缺失；增加浏览器依赖不属于当前工作流职责 | 暂无可用能力 | **维持未覆盖**；不接入 |
| `local-super-agent` | 无 git remote、非公开可 checkout；不在矩阵 | 不满足公开仓库 checkout 前提 | 不适用 | **不纳入 Compat**（维持观察，见 M1-3） |

## 3. M2-2 条件实施结论

- **结论：M2-2 条件不满足，不激活、不实施**；不修改 `.github/workflows/downstream-compat.yml`、`test/contracts/downstream-compat-matrix.test.ts`、`docs/guide/release.md` 或 `docs/i18n/en-US/guide/release.md`，不触发真实 run / `workflow_dispatch`。
- **条件未满足项（逐项）**：
  1. **低风险可验证的命令**：`caomei-todo` / `rss-impact-next` / `afdian-linker` 均无「自包含、稳定、低耗时」的现成关键流 / 视觉命令可直接放入矩阵；均需安装 Chromium / CJK 字体、准备数据夹具或 build + 启动服务，或分 4 次矩阵调用；在当前 30 分钟 job 预算与既有最低面形态下不满足「低风险可验证」。
  2. **环境与夹具**：`caomei-todo` 需要 `reset-visual-db` / `create-user` 与生产 build；`rss-impact-next` 需要临时 SQLite、RSS fixture server、3 视口 E2E 与构建；`afdian-linker` 需要固定字体与 4 次视觉矩阵；上游 workflow 尚未准备这些环境，贸然接入会把环境缺失 / 字体漂移误判为兼容回归。
  3. **视觉语义**：`rss-impact-next` 无独立像素视觉基线，无法按现有「视觉回归」字段登记；`afdian-linker` 与 `caomei-todo` 有基线但需固定渲染环境与基线与下游同步（基线在下游仓库，移动目标）。
  4. **能力缺口**：`caomei-auth` / `dependfix` 无可用浏览器脚本；`local-super-agent` 无 git remote，均无法靠上游单方面补齐。
  5. **授权门槛**：本任务只授权评估，未授权修改 workflow 或触发真实 `workflow_dispatch`；即使评估通过，也需用户明确批准 workflow 变更、超时 / 运行时预算与实际 run。
- **后续重新评估条件（不自动启动）**：若下游提供自包含、可重复、无外部凭据且在合理超时内（如新增独立 job 且经基线 / 字体固定）的低 flaky 命令，且用户明确批准 workflow 修改与真实 run 授权，可再按仓增量评估（优先单独 job / 可选触发，不改动当前 6 仓最低面语义）。当前维持「未覆盖 + 风险」登记，不将绿 run 读成关键流 / 视觉已覆盖。

## 4. 同步与验证

- 本记录不修改工作流 / 契约测试 / 发布指南 / 下游 / Backlog 裁决；同步 `docs/plan/todo.md` 进度、`docs/plan/roadmap.md` / 治理索引见本批次；独立 Review Gate 工件 `artifacts/review-gate/2026-12-30-phase69-evaluation-review.md`（结论以工件为准）。
- 批次文档门禁通过；未触发真实 run、未发布、未 push。
