# Phase 67 M3-1：Downstream Compat 扩面只读确认与 caomei-todo 条件接入（N6）

- **时间**：2026-12-21（只读快照；2026-12-22 落档）
- **条目**：Phase 67 M3-1（N6 `Downstream Compat` 扩面只读确认与条件接入）
- **输入**：[Phase 67 登记批次](./2026-12-21-phase67-registration.md) §2；[2026-12-21 下一阶段规划草案](../../plan/drafts/2026-12-21-next-stage-planning.md) M3-1
- **边界**：只读确认 `caomei-todo` 公开可检入性/命令/能力；本轮**不修改下游仓库**、不触发 `downstream-compat.yml` / `workflow_dispatch`、不发布；D4 只读确认后满足条件才登记矩阵

## 1. 只读确认结果

| 项 | 事实 | 证据 |
| :--- | :--- | :--- |
| 公开可检入 | `CaoMeiYouRen/caomei-todo` 公开（`isPrivate=false`），默认分支 `master`；`origin` 为 `git@github.com:CaoMeiYouRen/caomei-todo.git` | `gh repo view CaoMeiYouRen/caomei-todo --json isPrivate,defaultBranchRef,nameWithOwner`；只读 HEAD `d9aa33f`（2026-12-21 02:57 +0800） |
| 包管理 / Node | `packageManager: pnpm@11.28.5`；`engines.node >=22`；根包名 `caomei-todo`，workspace `packages: ['.', 'packages/*']` | 下游 `package.json`、`pnpm-workspace.yaml` |
| 构建 / 类型命令 | `typecheck: nuxt typecheck`；`build: pnpm --filter mcp-server build && nuxt build`；`postinstall: nuxt prepare`；子包 `packages/mcp-server` 名为 `mcp-server`（`tsdown`） | 下游 `package.json`、`packages/mcp-server/package.json` |
| 关键流 / 视觉能力 | 有 `test:unit` / `test:integration` / `test:e2e:smoke` / `test:visual` 脚本；但 `test:visual` / e2e 需要 Playwright Chromium、Noto Sans CJK 字体与本地数据夹具（见下游 `.github/workflows/e2e.yml`） | 下游 `package.json`、`.github/workflows/e2e.yml:75-110` |
| 当前状态 | 仍为 `caomei-ui ^1.8.0`（lockfile `caomei-ui@1.8.0`），未升级 1.9.0；HEAD `d9aa33f`；工作区干净 | 下游 `package.json:57`、`pnpm-lock.yaml:3824`、`git status` |

## 2. 接入动作

- `.github/workflows/downstream-compat.yml` 新增 `caomei-todo` 矩阵条目：
  - `repository: CaoMeiYouRen/caomei-todo`、`target-package: caomei-todo`、`timeout-minutes: 30`
  - `setup-command: pnpm exec nuxt prepare`
  - `typecheck-command: pnpm typecheck`、`build-command: pnpm build`
  - `critical-command: ''`、`visual-command: ''`（按未覆盖登记，不伪装为已覆盖）
- 文件头「未覆盖 + 风险」增加 `caomei-todo`：公开/pnpm 11/Node >=22、只覆盖 `typecheck` + `build`，关键流/视觉未覆盖（Playwright Chromium、Noto Sans CJK、本地数据夹具未在本工作流安装/准备）。
- 发布指南 `docs/guide/release.md` 与 `docs/i18n/en-US/guide/release.md` §10 同步：
  - 受检清单加入 `caomei-todo`（根包，公开 / pnpm 11 / Node >=22，`typecheck` + `build`）；
  - 未覆盖清单加入 `caomei-todo`（关键流与视觉均未覆盖及原因）；
  - 「三仓并行」改为「四仓并行」；变更历史补 `2026-12-22 扩容`（未真实 workflow run，下一次授权 dispatch/发布窗口首跑复核）。
  - 其他下游的消费/接入状态留待 M3-2 只读反馈回收后按实况更新，不在 M3-1 变更（避免与 2026-12-21 规划快照冲突）。
- `test/contracts/downstream-compat-matrix.test.ts`：`arrayContaining` 加入 `caomei-todo`，锁定受检面登记。

## 3. 验证

- `./node_modules/.bin/vitest run test/contracts/downstream-compat-matrix.test.ts`：通过（解析到 4 个矩阵条目，每项含 `critical-command`/`visual-command` 字段）
- `lint-md` 变更文档：通过
- `pnpm docs:check`：通过（链接/锚点/i18n parity）
- `git diff --check`：通过
- 未执行真实 `downstream-compat.yml` run（本轮不 push/不 workflow_dispatch，D4 只读；满足 acceptance 的「只读确认与条件接入」，首次真实运行留待下一次授权 dispatch/发布）。

## 4. 未覆盖与边界

- 未修改 `caomei-todo` 仓库；未在 GitHub runner 上实际执行 `caomei-todo` 的 `typecheck`/`build`（本地只读确认命令存在，未运行下游安装/构建以免改动下游工作区）。
- `caomei-todo` 关键流 / 视觉回归未纳入本工作流：需 Playwright 浏览器、CJK 字体与数据夹具；按未覆盖登记。
- `rss-impact-next` / `afdian-linker` / `local-super-agent` 仍未接入矩阵，待后续条件确认（本轮不扩范围）。
- 既有三家条目（`dependfix` / `caomei-auth` / `momei`）未改动。

## 5. Review Gate

- 独立 reviewer（当前会话内 `subagent`，`quick`）：R1 **Reject**（1 blocker：发布指南/记录把 `rss-impact-next` / `afdian-linker` 写成已完成 1.9.0 迁移，与 2026-12-21 规划快照冲突；已撤回该跨范围更新，留 M3-2 据实回收；1 warning：治理记录 §5 未回填/Gate 结论与 todo 未同步，已在本批回填；1 suggest：pnpm/action-setup 未显式锁版本，属既有工作流约定）；修复后 R2 复核记录见工件 `artifacts/review-gate/2026-12-21-phase67-m3-1-downstream-compat-review.md`。

## 6. 提交与载体

- 提交：`c94aaea6 ci(release): 将 caomei-todo 纳入下游兼容矩阵`
- 同步：`docs/design/governance/index.md`；`docs/plan/todo.md` 统一回填（M3-1 已交付）
