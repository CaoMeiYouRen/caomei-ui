# 周审计（UI standard 定向 + 安全专项）：2026-12-26

## 1. 结论

- 本轮为 **Phase 68 收口后的周审计**（非发版前审计）：UI 定向审计 `standard` + 安全专项 + 周回归本地等价执行。覆盖范围内未发现 blocker / warning / suggest，结论 **Pass（standard 定向范围）**；`deep` 全矩阵与真机未覆盖，见 §6。
- **周回归**：`GIT_CONFIG_GLOBAL=/dev/null pnpm -s verify:release` 在当前容器负载下单次 900s 超时，被截断于 `docs:build`；此前 `verify:static`（lint / stylelint / lint-md / typecheck / typecheck:docs）、`test:coverage`（274 文件 / 4652 用例全通过；Statements 90.88% / Branches 83.28% / Functions 93.33% / Lines 90.24%）、`check:coverage`、`build`、`check:build`（38 exports）、`check:resolver`、`check:nuxt`、`check:qrcode-treeshake` 均通过；随后单独补跑 `docs:build`（132.20s，exit 0）、`governance:check`（exit 0）、`docs:check`（exit 0），覆盖 `regression-weekly.yml` 的 **Core Regression** job（`verify` + test:coverage / check:coverage + docs:build / docs:check）与 **Security Audit** job（`pnpm audit` + `check:licenses` 含于 `governance:check`），无项目侧失败；该工作流的 **E2E Test**（9 project）与 **E2E Visual & Gallery**（`test:e2e:gallery` / `capture:styles` / `test:visual`）未在周回归中执行（`test:visual` 另在 UI 审计执行 73 passed；其余见 §6 未覆盖）。
- **UI 审计**：自 2026-12-25 周审计（`8058c086`）以来到 `9b381b1e` 共 22 个文件改动、**`src/` 0 文件 / 0 提交**（无组件、样式、token、运行时代码变化）；改动为 `.github/workflows/downstream-compat.yml`、契约测试、`docs/guide/release.md` 中英与 `docs/plan/**` / 治理记录。真实 Chromium 定向矩阵覆盖 7 个文档页 / 夹具页（release zh/en、plan/todo、plan 草案、Phase 68 归档、button、data-table）× 1440/390 × 亮/暗 = **28 格**：0 横向溢出、0 console error / pageerror / HTTP ≥ 400、28 次 axe（WCAG 2 A/AA + 2.1 A/AA）**0 违规**；`pnpm test:visual` **73 passed（6.9m）**，视觉基线全部匹配、未更新任何基线。
- **安全审计**：`pnpm check:security-alerts` exit 0（critical / high / medium / low / note 均 0；0 项豁免）；`pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` → `No known vulnerabilities found`；`gh api` open Dependabot / Code Scanning 告警均 0；`pnpm check:audit-gate` 通过（最近发版前 UI 审计 2026-12-20，发布阻断项 0）；工作流权限最小化、未发现 `pull_request_target` / 硬编码凭据 / 源码外泄面。
- **状态**：`lastUiAudit` 与 `lastSecurityAudit` 更新为 `2026-12-26` / `standard` / `pass` / `9b381b1e…`；`nextAudit` 维持 `2027-01-01`；**未更新** `lastReleaseUiAudit`（仍 2026-12-20，本轮非发版前审计）；既有 `findings` 保持 `verified` 不变；本轮无新增 finding、无缺陷修复、无 blocker 登记。

## 2. 范围与基线

- **基线**：上次周审计 `2026-12-25`（revision `8058c086a6e34c65e4a06b9558dff1e7177ce9de`）→ 本轮 `9b381b1e672756e0d28cfd6bcebf2dc21126ff4f`；`nextAudit` 原值 2026-12-25 已执行，本轮为 2026-12-26 补充周审计，`nextAudit` 仍为 `2027-01-01`。
- **变更统计**：`git diff --name-only 8058c086..9b381b1e` 共 **22 文件**；`git diff --name-only 8058c086..9b381b1e -- src` = 0；`git log --oneline 8058c086..9b381b1e -- src` = 0 提交。
- **变更面**：
  - 工作流 / 契约：`.github/workflows/downstream-compat.yml`（新增 rss-impact-next / afdian-linker 最低面矩阵条目与未覆盖登记；未改步骤 / 触发 / 权限）、`test/contracts/downstream-compat-matrix.test.ts`（6 条目 + 长度断言）。
  - 文档：`docs/guide/release.md` 与 `docs/i18n/en-US/guide/release.md` §10；`docs/plan/**`（todo / roadmap / backlog / recurring / todo-archive / archive / drafts / 归档块）与 `docs/design/governance/**`（Phase 68 登记 / M1-1~M1-3 / M2-1 / 归档 / 周审计记录 / 索引 / audit-state）。
  - 无 `src/`、`docs/components/**`、`docs/examples/**`、主题 / 样式 / locale 改动；无新依赖 / 公共 API 变更。

## 3. UI 审计（真实浏览器 / axe / 对比度 / 响应式 / 亮暗）

- **脚本与证据**：`test-results/ui-audit/2026-12-26/run-audit.mjs`（`HEAD_SHA=9b381b1e…`）；原始证据 `report.json`、`summary.json`、`run.log`、`screens/`（28 张截图，均 gitignored）。
- **矩阵**：真实 Chromium headless（`--no-sandbox --disable-dev-shm-usage --no-zygote`），`deviceScaleFactor: 1`，`reducedMotion: 'reduce'`；页面 7 个：`/guide/release`、`/en-US/guide/release`、`/plan/todo`、`/plan/drafts/2026-12-25-round2-plan-b-preassessment`、`/plan/archive/todo-archive-phases-68`、`/components/button`、`/components/data-table`；视口 1440×900 / 390×844 × light / dark = **28 格**。
- **结果**：
  - 横向溢出：0 / 28；console error / pageerror / HTTP ≥ 400：0 / 28；`.vp-doc` 均渲染；亮/暗实际切换生效（body 背景 light `rgb(255, 255, 255)` / dark `rgb(27, 27, 31)`，暗色 `html.dark`）。
  - axe：28 次扫描（WCAG 2 A/AA + 2.1 A/AA，含 color-contrast）**0 违规**；报告未单独输出数值化对比度比率数组，对比度结论以 axe color-contrast 0 违规为准；链接 / 代码计算样式样本为 VitePress 默认主题（link `rgb(52, 81, 178)`、code `rgb(52, 81, 178)` / 背景 `rgba(142, 150, 170, 0.14)`，字号 14px / 行高 21px）。
  - **观察（非缺陷）**：自动 H1 检查对 `/plan/archive/todo-archive-phases-68` 4 格报 `title` 为空——该归档页正文无 H1（以 `## Phase 68：下游兼容扩面与可选 API 判定（2026-12-26 完成并归档；不发布）` 为章节标题，H2/H3 结构完整），属内部归档载体形态，不构成 UI / 可访问性缺陷，未修改。
  - 组件回归：`/components/button`、`/components/data-table` 28 格中占 8 格，0 溢出 / 0 错误 / axe 0 违规；无源码改动。
- **视觉基线归因**：`pnpm -s test:visual` → **73 passed（6.9m）**；未更新任何 `test/visual/__screenshots__/**`，对比基线无漂移；本轮不涉及视觉基线重采。`pnpm test:visual` 输出中 `[CaomeiChart] 未找到可选依赖 vue-echarts` 为夹具按设计未安装可选 peer 的既有环境提示，不影响 73 项通过，非视觉漂移。

## 4. 周回归（本地等价执行，无 push / dispatch）

- **命令与结果**：
  - `GIT_CONFIG_GLOBAL=/dev/null pnpm -s verify:release`（日志 `/tmp/opencode/20261226-weekly-verify-release.log`）：`verify:static`（`lint:check`、`lint:css:check`、`lint:md:check`、`typecheck`、`typecheck:docs`）通过；`test:coverage` 274 文件 / 4652 用例通过（Statements 90.88% / Branches 83.28% / Functions 93.33% / Lines 90.24%）；`check:coverage` 通过；`build`、`check:build`（38 exports）、`check:resolver`、`check:nuxt`、`check:qrcode-treeshake` 通过；随后在 `docs:build` 阶段因单次 900s 超时被终止（非项目失败；现场观察到同机另有其他项目回归 / Nuxt dev 进程占用，仅作现场观察，不作项目失败归因）。
  - 补跑 `pnpm -s docs:build` → exit 0（132.20s，日志 `/tmp/opencode/20261226-weekly-docsbuild.log`）；`pnpm -s governance:check` → exit 0（`/tmp/opencode/20261226-weekly-governance.log`，审计落档后复跑 `/tmp/opencode/20261226-weekly-audit-gov.log`）；`pnpm -s docs:check` → exit 0（`/tmp/opencode/20261226-weekly-docscheck.log`、审计落档后复跑 `/tmp/opencode/20261226-weekly-audit-docscheck.log`）。
  - `pnpm -s check:audit-gate` → 通过（最近发版前 UI 审计 2026-12-20；发布阻断项 0）。
- **判定**：周回归工作流的 Core Regression job（`verify` + `test:coverage` + `check:coverage` + `docs:build` + `docs:check`）与 Security Audit job（`pnpm audit` + `check:licenses`）有 exit 0 本地证据；**未执行** E2E Test（9 project）与 E2E Visual & Gallery（`test:e2e:gallery` / `capture:styles`，`test:visual` 已在 UI 审计单独执行）；未触发 GitHub `workflow_dispatch`（用户 2026-12-26 规则禁止）。

## 5. 安全审计

- **告警台账**：
  - `pnpm -s check:security-alerts` → exit 0：`critical 0 / high 0 / medium 0 / low 0 / note 0（open 0 / dismissed 0）`，0 项豁免；`.github/security-alerts-exemptions.json` 为 `{"exemptions": []}`；未 dismiss / 忽略任何告警，未打印 token。
  - `pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` → `No known vulnerabilities found`（exit 0）。
  - 只读 `gh api repos/CaoMeiYouRen/caomei-ui/dependabot/alerts?state=open` → 0；`code-scanning/alerts?state=open` → 0。
- **依赖与供应链**：无新增运行时依赖（Phase 68 仅工作流 / 文档 / 契约测试）；`pnpm why domutils` 仅 `domutils@4.1.2`（`stylelint-config-cmyr → postcss-html → htmlparser2 → domutils` 开发链）；`pnpm-lock.yaml` 无改动。
- **权限 / 外部调用 / 工作流**：`.github/workflows/*.yml` 权限逐项核对——`downstream-compat.yml` / `security-alerts.yml` / `test.yml` 为 `contents: read`；`regression-weekly.yml` 为 `contents: read` + `security-events: read`；`docs.yml` 为 `contents: read` + `pages: write` + `id-token: write`（GitHub Pages 部署所需）；`release.yml` 的 `release` job 为 `id-token: write`（npm Trusted Publishing）+ `contents: write`（semantic-release commit / tag / release）+ `issues: write` + `pull-requests: write` + `actions: read`（周回归门禁查询），`dispatch-downstream` job 为 `actions: write` + `contents: read`（发布后 dispatch compat）；无 `pull_request_target`；`uses` 均为版本标签（无 `@main` / `@master`）；外部凭据仅经 `secrets.*` 注入，未见新增权限或外部调用面；Phase 68 新增的 downstream 矩阵只读公开仓、无新 secret；本轮未触发 release / dispatch。
- **密钥 / 脱敏**：`git ls-files` 无被跟踪 `.env*`；`.env.local` 命中 `.gitignore`；跟踪文件内未命中 `ghp_` / `github_pat_` / `npm_` / `sk-` 等 token 形态；本轮命令未输出真实 token / secret / 下游私有数据。
- **发布门禁口径**：`pnpm check:audit-gate` 通过（tier `important` / `externalExposure` `public-web`，`lastReleaseUiAudit` 2026-12-20 pass / standard，发布阻断项 0）；本轮未发布、未 push、未触发 release / tag / dispatch。

## 6. 未覆盖边界

- 本轮为 `standard` 定向审计，未执行 `deep` 全矩阵：320 / 360 / 1024 / 1536 / 1920 视口、RTL、全部组件逐页截图、长文案语言、全部主题预设组合未覆盖；组件视觉仅由既有 `test:visual` 73 项基线覆盖，未新增/重采基线。
- 真实浏览器矩阵仅覆盖 7 页（本轮变更文档页 + button / data-table 组件页），未逐页遍历其余文档页；其余文档页由 `docs:check` / 构建链接检查覆盖。
- 未执行真机（iOS `dvh` / 触摸惯性 / 软键盘 / 读屏）与跨内核（Firefox / WebKit）本轮复核；未校验 GitHub 仓库外部设置 / 分支保护。
- 周回归未执行 `regression-weekly.yml` 的 E2E Test（9 project：desktop / tablet / mobile / firefox / webkit 等）与 E2E Visual & Gallery（`test:e2e:gallery` / `capture:styles`）；`test:visual` 仅在 UI 审计中单独运行。
- 周回归为本地等价执行，未运行 GitHub `Weekly Regression` 工作流（用户规则禁止 push / dispatch）；单次 `verify:release` 在 `docs:build` 前被超时截断，已用独立 `docs:build` / `governance:check` / `docs:check` 补全，但未在同一进程内再次完整串行跑完 `verify:release`。
- 未修改下游仓库，未执行 Downstream Compat 真实 run；`rss-impact-next` / `afdian-linker` 新矩阵条目仍待首次真实 run。

## 7. 证据与复跑

- 原始证据（gitignored）：
  - `test-results/ui-audit/2026-12-26/`：`run-audit.mjs`、`report.json`、`summary.json`、`run.log`、`revision.txt`、`screens/`（28 张）。
  - 日志：`/tmp/opencode/20261226-weekly-verify-release.log`（static / coverage / build / check-* 通过，docs:build 截断）、`/tmp/opencode/20261226-weekly-docsbuild.log`、`/tmp/opencode/20261226-weekly-governance.log`、`/tmp/opencode/20261226-weekly-docscheck.log`、`/tmp/opencode/20261226-weekly-test-visual.log`、`/tmp/opencode/20261226-security-alerts.log`、`/tmp/opencode/20261226-npm-audit.log`。
- 复跑命令：

```bash
HEAD_SHA=9b381b1e672756e0d28cfd6bcebf2dc21126ff4f node test-results/ui-audit/2026-12-26/run-audit.mjs
pnpm -s test:visual
pnpm -s docs:build && pnpm -s docs:check && pnpm -s governance:check
pnpm -s check:security-alerts && pnpm audit --registry=https://registry.npmjs.org --audit-level moderate
pnpm -s check:audit-gate
```

- 关联记录：[2026-12-25 周审计](./2026-12-25-weekly-audit.md)、[2026-12-20 发版前 UI 审计](./2026-12-20-release-ui-audit.md)、[Phase 68 归档批次](./2026-12-26-phase68-archive.md)。
