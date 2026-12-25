# Phase 68 M1-1：Downstream Compat 扩面至 rss-impact-next 与 afdian-linker（两仓最低面）

- **时间**：2026-12-25
- **条目**：Phase 68 M1-1（`Downstream Compat` 扩面至 `rss-impact-next` / `afdian-linker`，两仓最低 `typecheck` + `build`）
- **输入**：[Phase 68 登记批次](./2026-12-25-phase68-registration.md) §2；[2026-12-25 方案 B 预评估](../../plan/drafts/2026-12-25-round2-plan-b-preassessment.md) §2
- **边界**：只读预检 + 本仓矩阵 / 文档 / 契约测试；**未修改下游仓库**、未触发 `workflow_dispatch`、未发布；关键流 / 视觉不发散

## 1. 只读预检摘要（2026-12-25，证据见预评估 §2）

| 项 | `rss-impact-next` | `afdian-linker` |
| :--- | :--- | :--- |
| 可见性 / 默认分支 | PUBLIC，默认 `master`（`gh repo view` 只读确认）；`CaoMeiYouRen/rss-impact-next` | PUBLIC，默认 `master`；`CaoMeiYouRen/afdian-linker` |
| 包 / 包管理 / Node | 根包 `rss-impact-next`（单包）；`pnpm@11.28.5`，lockfile 9.0；engines `^22.23.4 \|\| ^24.22.1 \|\| >=26.12.1` | 根包 `afdian-linker`（单包）；未声明 `packageManager`，lockfile 9.0；engines `^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0` |
| setup / typecheck / build | `postinstall: nuxt prepare`；`typecheck: nuxt typecheck`；`build: nuxt build` | `postinstall: nuxt prepare`；`typecheck: nuxt typecheck --noEmit`；`build: nuxt build` |
| `caomei-ui` 版本 | `1.9.0`（精确，lock `1.9.0`）；`minimumReleaseAgeExclude` 含 `caomei-ui@1.9.0` | `^1.9.0`（lock `1.9.0`） |
| 关键流 / 视觉能力 | 有 `test:e2e`（`playwright test`，3 视口，webServer `pnpm run build && node .output/server/index.mjs`）/ `test:a11y`（`--grep @a11y`）；需 Playwright Chromium 安装；无独立 `test:visual`（视觉证据在 e2e 内，非像素基线） | 无浏览器关键流脚本（`tests/e2e/*.ts` 4 文件为 vitest 单测：3 个 node 环境 + 1 个 happy-dom，随 `pnpm test`）；`test:visual`（`pnpm build && node scripts/testing/visual-baseline.mjs`，需 Chromium + 固定 Noto Sans CJK / DejaVu 字体，完整 72 张需按主题 / 语言 4 次调用）；`test:a11y`（axe 审计，需 Chromium） |
| 时点快照 | HEAD `c73788f4`（2026-12-25 02:35），工作区干净 | HEAD `8cc1a57`（2026-12-24 22:29），工作区 28 项未提交（T4 后认证页 / 视觉基线 / 审计截图在途） |

## 2. 接入动作

- `.github/workflows/downstream-compat.yml` 新增两个矩阵条目（位于 `caomei-todo` 之后）：
  - `rss-impact-next`：`repository: CaoMeiYouRen/rss-impact-next`、`target-package: rss-impact-next`、`timeout-minutes: 30`、`setup-command: pnpm exec nuxt prepare`、`typecheck-command: pnpm typecheck`、`build-command: pnpm build`、`critical-command: ''`、`visual-command: ''`。
  - `afdian-linker`：`repository: CaoMeiYouRen/afdian-linker`、`target-package: afdian-linker`、`timeout-minutes: 30`、`setup-command: pnpm exec nuxt prepare`、`typecheck-command: pnpm typecheck`、`build-command: pnpm build`、`critical-command: ''`、`visual-command: ''`。
- 文件头「未覆盖 + 风险」逐仓登记：
  - `rss-impact-next`：公开仓库 / pnpm 11 / Node engines 见 §1；本轮仅 `typecheck` + `build`；关键流与视觉未覆盖（有 `test:e2e` / `test:a11y`，但当前工作流未安装 Playwright Chromium，且 E2E 自带 build + 启服务；视觉仅截图 / 无溢出断言、无像素基线；E2E 不依赖外部凭据）。
  - `afdian-linker`：公开仓库 / pnpm 11 / Node engines 见 §1；本轮仅 `typecheck` + `build`；关键流未覆盖（`tests/e2e` 为 vitest 单测，无浏览器关键流脚本）；视觉未覆盖（`test:visual` 需 Chromium 与固定 Noto Sans CJK / DejaVu 字体，完整 72 张需 4 次主题 / 语言矩阵调用，且工作区基线在途）；`test:a11y` 非关键流、当前矩阵无对应字段。
  - 同步文件头判定年份注记（2026-12-25 增补两仓最低面）。
- 发布指南 `docs/guide/release.md` 与 `docs/i18n/en-US/guide/release.md` §10 同步：
  - 「已在受检面」加入 `rss-impact-next` 与 `afdian-linker`（根包 / 公开仓库 / pnpm 11 / setup `pnpm exec nuxt prepare` / `typecheck` + `build`）；
  - 「关键流 / 视觉回归覆盖」加入两仓未覆盖原因（与工作流头一致）；
  - 「已消费但未接入」移除两仓（仅保留 `local-super-agent`）；
  - 触发与容量「四仓按 matrix 并行」改为「六仓按 `matrix` 并行」；变更历史追加 2026-12-25 扩容（尚未真实 run，下一次授权 dispatch / 发布窗口首跑复核）。
- `test/contracts/downstream-compat-matrix.test.ts`：`arrayContaining` 加入 `rss-impact-next` 与 `afdian-linker`（6 个条目均须解析到，且每项声明 `critical-command` / `visual-command`）。
- 既有 4 家条目（`dependfix` / `caomei-auth` / `momei` / `caomei-todo`）未改动；工作流步骤 / 触发条件 / 权限未改动；未添加浏览器安装 / 字体准备步骤（不发散到关键流 / 视觉）。

## 3. 未覆盖与风险

- **未执行真实 workflow run**：本阶段不触发 `workflow_dispatch`、不发布；两仓未在 GitHub upstream runner 上实际跑 `pnpm i --frozen-lockfile` / `typecheck` / `build`，Node `lts/*` 与 engines 的匹配、上游 pnpm 11.17.0 与两仓 lockfile 的兼容性均待真实 run 验证。
- **未覆盖面**：`rss-impact-next` 关键流 / 视觉未覆盖（需 Chromium 安装，若后续接入建议 `E2E_SKIP_BUILD=1 pnpm test:e2e` 并另立 workflow 能力切片）；`afdian-linker` 关键流未覆盖、视觉未覆盖（Chromium + 固定 CJK / DejaVu 字体 + 4 矩阵调用 + 工作区基线稳定）；`test:a11y` 均不在当前矩阵字段内。
- **下游漂移**：`afdian-linker` 工作区有 28 项未提交改动（T4 后视觉基线 / 认证页 / 审计截图），仅作 2026-12-25 时点观察；真实 run 前须重新核对分支 HEAD 与工作区状态并按 revision 归因。
- **`caomei-todo` 首跑**：仍按 Phase 68 登记口径，`workflow_dispatch` 需单独用户授权，本次未触发。

## 4. 验证

- `pnpm exec vitest run test/contracts/downstream-compat-matrix.test.ts`：通过（6 个矩阵条目；字段与回归步骤契约保持）。
- `GIT_CONFIG_GLOBAL=/dev/null pnpm -s verify:release`：exit 0（覆盖 `verify:static` 含 `lint:check` / `lint:css:check` / `lint:md:check` / `typecheck` / `typecheck:docs`、`test:coverage`、`check:coverage`、`verify:build` 含 `build` / `check:*` / `docs:build` / `docs:check:i18n-routing`、`governance:check`）。
- `pnpm exec vitest run test/contracts/downstream-compat-matrix.test.ts`：4 tests passed（6 个矩阵条目）。
- `lint-md` 变更文档、`check-docs-table-columns`、`check-governance-records`、`check-stage-counts`、`check-stage-progress`、`check-planning-numbers`、`git diff --cached --check`、`check-staging-hygiene`：通过。
- **审查工件**：`artifacts/review-gate/2026-12-25-phase68-m1-1-review.md`（独立 Review Gate 含安全视角）。
- 未执行：真实 `downstream-compat.yml` run、下游仓库构建、发布。

## 5. Review Gate

- 独立 Review Gate（含安全视角，`standard`）：**Pass**（R1 计数：blocker 0 / warning 1 / suggest 4；工件 `artifacts/review-gate/2026-12-25-phase68-m1-1-review.md`）。
- W1（`.session` 未同步登记态）已在本批回填 `.session/current-task.yaml` 与 `.session/runtime-state.json`；S1（`afdian-linker` pnpm 11 口径）与 S2（工作区基线在途时点性）、S3（Backlog 空格）、S4（契约测试 6 条目长度）均已关闭，复核确认见工件。

## 6. 提交与载体

- 提交：同批本地中文 Conventional Commit（未 push）；Phase 68 登记与 M1-1 交付分别提交，SHA 见交付汇报与 git 历史。
- 同步：`docs/plan/todo.md`（阶段进度与 M1-1 状态）、`docs/plan/roadmap.md`（Phase 68 登记）、`docs/plan/backlog.md`（移出 Compat 扩面候选 + 裁定说明）、`docs/design/governance/index.md`（登记批次与 M1-1 记录）。
