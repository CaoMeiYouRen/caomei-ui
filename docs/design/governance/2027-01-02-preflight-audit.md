# 1.9.2 发布前预检审计：周回归 + 安全审计 + UI 审计复核（2027-01-02）

- **时间**：2027-01-02 约 16:42 +08（周六）
- **性质**：1.9.2 正式发布前预检（用户 2027-01-02 同意推进发布流程：先跑周回归、安全审计与 UI 审计，无问题后再由用户明确授权发布）。**本轮未打 tag、未触发 `Release` / `pnpm release` / `npm publish`、未手动触发任何 `workflow_dispatch`、未改源码 / 依赖 / 配置 / 下游**。
- **基线**：`HEAD = 3bd8a0e50a987509f04877f0e1c1341655b84c6c`（= `origin/master`，由 `6b44abe3` 前进 1 个 docs/audit-state 提交）；`latest = 1.9.1`；预期版本 `1.9.2`。HEAD 相对 `6b44abe3` 仅新增 / 修改 4 个文件（`2027-01-02-release-readiness.md`、`2027-01-02-release-ui-audit.md`、`audit-state.json`、`index.md`，+164 / −3），**无 `src/**`、依赖、构建配置、测试或视觉基线变化**。
- **上游依据**：[2027-01-02 发布预备](./2027-01-02-release-readiness.md)、[2027-01-02 发版前 UI 审计](./2027-01-02-release-ui-audit.md)、[2027-01-01 周审计](./2027-01-01-weekly-audit.md)、[审计规范](../../standards/audit.md)、[安全规范](../../standards/security.md)、[发布指南](../../guide/release.md)、`.github/workflows/regression-weekly.yml`。

## 1. 结论

- **周回归：通过**。按 `regression-weekly.yml` 口径在 HEAD `3bd8a0e5` 本地复跑核心回归（`verify` / `test:coverage` + `check:coverage` / `docs:build` / `docs:check`）、视觉回归（`test:visual`）、文档站回归（`test:e2e:gallery`）、`capture:styles`、消费方可见面差分全部通过；E2E 9 project 以官方 Weekly Regression run `53263348473`（HEAD 同代码树 `6b44abe3`，全部 6 job success）为准（本地整包并发复跑因容器 CPU 争用中断，见 §7）；`pnpm check:weekly-regression` exit 0。
- **安全审计（standard）：通过**。`check:security-alerts` exit 0（critical 0 / high 0 / medium 1 / low 1 / note 0，open 2 / dismissed 0，0 项豁免）；Code Scanning open 0、Secret Scanning open 0、豁免清单为空；`pnpm audit --prod` 无已知漏洞（`--audit-level moderate` 仅 2 项开发作用域 `glob@14.0.9`，可暂缓、非阻断）；供应链 / 工作流权限 / 密钥 / 配置复核无新增风险。
- **UI 审计：通过**。沿用 [2027-01-02 发版前 UI 审计](./2027-01-02-release-ui-audit.md)（`standard` Pass，`6b44abe3`），并在 HEAD `3bd8a0e5` 复跑关键项：真实 Chromium 6 页 × 4 组 = **24 格** 0 横向溢出 / 0 console·pageerror·HTTP≥400、**24 次 axe 0 违规**；`test:visual` **73 passed**、`test:e2e:gallery` **30 passed**、`capture:styles` **420 项 0 差异**（无视觉基线漂移）；`consumer-impact` 0 变化。
- **推送与 CI**：`3bd8a0e5` 已普通 push（`6b44abe3..3bd8a0e5`）；本次 push 触发的 4 个 workflow（Test / Deploy VitePress site to Pages / Security Alerts / CodeQL）全部 **success**（§5）。
- **发布结论**：**技术侧具备发布条件**；**尚未发布，等待用户明确授权**（`Release` 为 `workflow_dispatch`，本次未触发；无 tag、无 npm 发布）。
- **状态**：`lastSecurityAudit` / `lastUiAudit` 更新为 `2027-01-02` / `standard` / `pass` / 本记录 / `3bd8a0e5`；`lastReleaseUiAudit` 保持 `2027-01-02` / 发布前 UI 审计记录 / `6b44abe3`；`lastDeepAudit` 维持 `2026-12-05`；`nextAudit` 保持 `2027-01-08`；`findings` 不变；`pnpm check:audit-gate` 通过。

## 2. 周回归（本地复跑 + 官方 run）

> 口径对齐 `.github/workflows/regression-weekly.yml`：Core Regression（`verify` + `test:coverage` + `check:coverage` + `docs:build` + `docs:check`）、E2E Test（mobile / tablet / desktop 三片共 9 project）、E2E Visual & Gallery（`test:e2e:gallery` + `capture:styles` + `test:visual`）、Security Audit（`pnpm audit` + `check:licenses`）；另按本仓发布口径补 `diff-consumer-impact` 与 downstream-compat 状态核对。

| 周回归项 | 命令 / 来源 | 实测结果（HEAD `3bd8a0e5`，除注明） | 结论 |
| :--- | :--- | :--- | :--- |
| Core Regression · `verify` | `pnpm run verify`（`/tmp/opencode/p70-release/weekly-core.log`） | exit 0：`verify:static`（`lint:check` / `lint:css:check` / `lint:md:check` / `typecheck` / `typecheck:docs`）、全量单测、`verify:build`（`build` / `check:build` 38 exports / `check:resolver` / `check:nuxt` / `check:qrcode-treeshake` / `docs:build` / `docs:check:i18n-routing`）、`governance:check` 全部通过 | ✅ |
| Core Regression · 覆盖率 | `pnpm run test:coverage` + `pnpm run check:coverage` | exit 0；Statements **90.88%**（≥90）/ Branches **83.25%**（≥80）/ Functions **93.30%**（≥90）/ Lines **90.24%**（≥90） | ✅ |
| Core Regression · 文档 | `pnpm run docs:build`；`pnpm run docs:check` | exit 0；exit 0（完整性 / 链接 / 结构 / 前门 / i18n 对账 / 表格 / 行数等） | ✅ |
| E2E Test（9 project） | 官方 Weekly Regression run `53263348473`（`6b44abe3`，代码树与 HEAD 相同）；`pnpm check:weekly-regression` | **6/6 job success**：Core Regression、E2E Test（mobile / tablet / desktop 三片，覆盖 mobile / mobile-320 / mobile-360 / mobile-414 / tablet / gap-900 / desktop / wide-1536 / desktop-1920）、E2E Visual & Gallery、Security Audit（created `2027-01-02T06:59:46Z` / completed `07:23:43Z`）；`check:weekly-regression` exit 0 | ✅ |
| E2E Visual & Gallery | `pnpm run test:visual`；`pnpm run test:e2e:gallery`；`pnpm run capture:styles` | `test:visual` **73 passed（4.8m）**；`test:e2e:gallery` **30 passed（2.7m）**；`capture:styles` **420 项 0 差异**；均未更新视觉基线 | ✅ |
| Security Audit（workflow 组成） | `pnpm audit --prod`；`pnpm audit --audit-level moderate`；`pnpm run check:licenses` | 生产依赖 `No known vulnerabilities found`；`--audit-level moderate` exit 1（2 项开发作用域 `glob@14.0.9`，见 §3）；`check:licenses` 通过（3 项条目标题版本落后由发布链 `prepare` 同步，既有提示） | ✅（dev 可暂缓） |
| 消费方可见面差分 | `diff-consumer-impact`（基线 `v1.9.1` 源码树） | `breaking 0 / additive 0 / changed 0`；components / props / events / slots / tokens / classNames 均 0 变化 | ✅ |
| downstream-compat | 矩阵契约测试（vitest 全量内）；`gh run list --workflow downstream-compat.yml` | 本次**未 dispatch**（不手动触发 workflow）；矩阵契约测试随全量单测通过；1.9.1 最近真实 run `51958375593` success（6 仓）；1.9.2 发布后由 Release `dispatch-downstream` job 自动触发，本仓发布前无可本地执行的下游 1.9.2 真实兼容器（下游均锁定 1.9.1） | 已核对（待发布后自动 dispatch） |
| 本地全量 E2E 复跑（9 project） | `pnpm exec playwright test` | 因容器 CPU 饱和（load average 13–27）导致时序敏感用例超时 / 失败，**中断且不计入结论**；改以官方 Weekly Regression run `53263348473` 为准（见 §7） | 不计入（见 §7） |

- **判读**：官方 Weekly Regression run `53263348473` 在 `6b44abe3` 全绿，而 HEAD `3bd8a0e5` 仅增 4 个 docs / audit-state 文件（无源码 / 依赖 / 测试 / 视觉基线变化），满足[发布指南 §1](../../guide/release.md)「运行早于待发布代码或依赖 / 视觉基线的变更，须在发布前重跑一次」的**不触发重跑**条件；本地在 HEAD 复跑的非 E2E 项全部通过，与官方 run 结果一致。

## 3. 安全审计（`standard`）

| 检查面 | 命令 / 证据 | 实测结果 | 结论 |
| :--- | :--- | :--- | :--- |
| 安全告警门禁 | `pnpm -s check:security-alerts` | exit 0：`critical 0 / high 0 / medium 1 / low 1 / note 0`（open 2 / dismissed 0，**0 项豁免**） | ✅ |
| Dependabot 告警 | `gh api repos/CaoMeiYouRen/caomei-ui/dependabot/alerts?state=open` / `state=dismissed` | open 2：`#100` **medium** `GHSA-ph72-6qx5-m2gq`（`glob >=10.4.0 <=15.0.4`，修复 `>=15.0.5`）、`#103` **low** `GHSA-w4g8-mp59-hhc3`（`glob >=9.2.0 <15.0.14`，修复 `>=15.0.14`）；dismissed 0 | ✅（medium / low 可暂缓，非阻断） |
| Code Scanning | `gh api .../code-scanning/alerts?state=open` | **0** | ✅ |
| Secret Scanning | `gh api .../secret-scanning/alerts?state=open` | **0** | ✅ |
| 豁免有效性 | `.github/security-alerts-exemptions.json` | `{"exemptions": []}`，无豁免项需要复核 | ✅ |
| 依赖审计 | `pnpm audit --prod`；`pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` | 生产作用域 `No known vulnerabilities found`；moderate 级 **2 项**（1 low / 1 moderate），全部为开发作用域 `glob@14.0.9`（三条传递链：`@lint-md/cli` / `@vue/test-utils→js-beautify` / `nuxt→nitropack→@vercel/nft`） | ✅（dev 可暂缓） |
| 许可合规 | `pnpm -s check:licenses` | 通过；`@lucide/vue` 1.94.0、`@tanstack/vue-table` 9.3.4、`reka-ui` 2.12.0 条目标题版本落后由发布链 `prepare` 同步；`embla-carousel-vue` 无随包 LICENSE 为既有登记提示 | ✅ |
| 供应链 / 依赖配置 | `package.json`、`pnpm-workspace.yaml`、`pnpm-lock.yaml`、`test/contracts/downstream-compat-matrix.test.ts` | 运行时依赖 8 项 / peer 5 项（`echarts` / `vue-echarts` / `md-editor-v3` / `@nuxt/kit` 为可选 peer）；`pnpm-workspace.yaml` **31** 条 overrides 含安全修复覆盖（`glob@^14: ^14.0.6` 等）；lockfile 无 `git+` / `http://` / GitHub 源解析；无新增运行时依赖（1.9.1 → HEAD 运行时仅 `reka-ui` 2.12.0 → 2.13.1、`@tanstack/vue-table` 9.3.4 → 9.3.8 锁更新，`@lucide/vue` lockfile 1.94.0 → 1.96.0（manifest `^1.48.0` 未变），以及 `commitizen` 6.1.1 与 `ws` / `js-yaml` / `minimatch` / `tar` / `node-forge` 等 override、开发 / 工具链传递依赖更新） | ✅ |
| CI / 权限 / 密钥 | `.github/workflows/*.yml` 只读核对；`git ls-files` | 6 个 workflow 权限：`test.yml` `contents: read`；`docs.yml` `contents: read` + `pages: write` + `id-token: write`；`security-alerts.yml` `contents: read`；`regression-weekly.yml` `contents: read` + `security-events: read`；`downstream-compat.yml` `contents: read`；`release.yml` release job `id-token: write` + `contents: write` + `issues: write` + `pull-requests: write` + `actions: read`，dispatch job `actions: write` + `contents: read`。无 `pull_request_target`；所有 `uses:` 均钉版本（无 `@main` / `@master`）；无被跟踪 `.env*`；对 `6b44abe3..3bd8a0e5` 的 diff（推送前即 `origin/master..HEAD`）以 `BEGIN (RSA|OPENSSH|EC) PRIVATE KEY`、`ghp_` / `github_pat_` / `sk-` / `npm_` / `AKIA` 形态扫描无命中（真实密钥 0） | ✅ |
| 审计门禁 | `pnpm -s check:audit-gate` | 通过：最近发版前 UI 审计 2027-01-02 / `standard` / pass（`6b44abe3`）；发布阻断项 0 | ✅ |

- **新增风险（`SEC-W01`，2027-01-01 周审计登记，状态 open / `releaseBlocking: false`）**：Dependabot `#100`（medium）与 `#103`（low）均为开发作用域 `glob@14.0.9`，来自 2027-01-01 前新发布的公告；当前 override `glob@^14: ^14.0.6` 受 14 线无修复版限制无法满足修复版（`>=15.0.14`）。按[安全规范 §2.1](../../standards/security.md) 仅 critical / high 阻断，medium / low 可暂缓；`check:security-alerts` exit 0。**建议**：后续依赖升级批次将 `glob@^14` 上修至 `^15.0.14`（跨大版本，需验证 `@lint-md/cli` / `js-beautify` / `nitropack` 兼容性），本轮不改依赖。
- **深 / 标准审计说明**：本轮为 `standard` 安全审计（依赖 / 供应链 / 告警 / 权限 / 密钥面），覆盖当前发布相关的全部安全面；`deep` 安全基线最近一次为 `2026-12-06`，上游要求的 2027-01-01 月度 `deep` 审计因调度 `enabled: false` 仍未执行（`lastDeepAudit = 2026-12-05`），属治理债务、不阻断本次发布（`check:audit-gate` 通过）。

## 4. UI 审计

- **沿用**：[2027-01-02 发版前 UI 审计](./2027-01-02-release-ui-audit.md)（`standard`，Pass，revision `6b44abe3`）：真实 Chromium 6 页 × 4 组 = 24 格 0 横向溢出 / 0 console error / pageerror / HTTP≥400，24 次 axe 0 违规，`test:visual` 73 passed，`form.e2e.ts --project=desktop` 7 passed，`consumer-impact` 0 变化。HEAD `3bd8a0e5` 相对 `6b44abe3` 无任何 `src/**`、组件文档或主题 / 样式变更，审计覆盖范围不变。
- **本轮在 HEAD `3bd8a0e5` 复跑关键项**：

| 面 | 实测（`3bd8a0e5`） | 结论 |
| :--- | :--- | :--- |
| 真实 Chromium 矩阵（`standard`） | 6 页（`/components/form`、`/en-US/components/form`、`/components/select`、`/components/select-button`、`/components/slider`、`/components/tabs`）× 1440×900 / 390×844 × light / dark = **24 格**：0 横向溢出、0 console error / pageerror / HTTP≥400、`.vp-doc` 均渲染、暗色 `html.dark` 命中、H1 非空；**24 次 axe 0 违规** | ✅ |
| 视觉回归 | `pnpm -s test:visual`：**73 passed（4.8m）**；未更新 `test/visual/__screenshots__/**` | ✅ |
| 文档站回归 | `pnpm -s test:e2e:gallery`：**30 passed（2.7m）** | ✅ |
| 计算样式冻结基线 | `pnpm -s capture:styles`：**420 项 0 差异** | ✅ |
| 消费方可见面 | `diff-consumer-impact`：0 / 0 / 0 | ✅ |

- **边界**：`standard` 深度（未取 `deep`：未覆盖 320 / 360 / 768 / 1024 / 1536 / 1920 全视口、RTL、全部主题预设组合、全部组件逐页截图、17 语言逐页）；未执行真机（iOS `dvh` / 触摸惯性 / 软键盘 / 读屏）与 Firefox / WebKit；月度 `deep` UI 审计（`lastDeepAudit = 2026-12-05`）仍待补跑，非本次发布阻断项。证据（gitignored）：`test-results/ui-audit/2027-01-02-preflight/`（`report.json`、`summary.json`、`screens/` 24 张）；日志 `/tmp/opencode/p70-release/ui-audit-preflight.log`、`test-visual-3bd8.log`、`test-gallery-3bd8.log`、`capture-styles.log`。

## 5. 推送与 CI 终态

- **推送前审计**：`origin/master..HEAD` 仅 1 提交 `3bd8a0e5 docs(release): 落档 1.9.2 发布预备与发版前 UI 审计`；`docs(release)` 类型、无 `!` / `BREAKING` / `Breaking-Review`、无密钥 / 临时文件（4 文件：2 新增治理记录 + `audit-state.json` + `index.md`）；`release.yml` 仅 `workflow_dispatch`（本次不触发）；工作区干净；`origin/master` 无远端新提交需同步。
- **推送**：`git push origin master` → `6b44abe3..3bd8a0e5 master -> master`（普通 push，无 force / 无改写历史）。
- **push 触发的 workflow 终态（head `3bd8a0e5`）**：

| workflow | run | 终态 |
| :--- | :--- | :--- |
| Test | `53270312130`（https://github.com/CaoMeiYouRen/caomei-ui/actions/runs/53270312130） | **success**（Quality / Test & Build / Visual / Cross-browser / Interactive E2E data-display·overlay·form 全部 success） |
| Deploy VitePress site to Pages | `53270312061`（https://github.com/CaoMeiYouRen/caomei-ui/actions/runs/53270312061） | **success** |
| Security Alerts | `53270312102`（https://github.com/CaoMeiYouRen/caomei-ui/actions/runs/53270312102） | **success** |
| CodeQL（Push on master） | `53270309228`（https://github.com/CaoMeiYouRen/caomei-ui/actions/runs/53270309228） | **success** |

- **未触发**：`release.yml`（`workflow_dispatch` 手动）、`downstream-compat.yml`（仅 tag / 手动）、`regression-weekly.yml`（仅 schedule / 手动）均未被本次 push 触发；无 release / tag / 发布动作。

## 6. 是否具备发布条件与残余风险

- **具备发布条件（技术侧）**：周回归全套（含官方 Weekly Regression run `53263348473` 6/6 success）、安全审计（critical / high 0，告警门禁与审计门禁通过）、UI 审计（发版前 `standard` Pass + HEAD 关键项复跑通过）、质量门 / 覆盖率 / 构建 / 治理门禁均通过；消费方可见面变化为 `FormItem` 标签聚焦行为修复与 `SelectButton` / `Slider` 窄屏样式，无 API / token / 类名变化、无 BREAKING；目标版本 `1.9.2` 未被占用；发布窗口（周六）与间隔（约 6 天 17 小时）满足。
- **尚未发布，等待用户明确授权**：`Release`（`workflow_dispatch`）须用户单独授权；授权前不创建 `v1.9.2` tag、不执行 npm publish。
- **残余风险与建议**：
  1. `SEC-W01`：`glob@14.0.9` 开发作用域 medium / low 2 条告警（非阻断）；建议后续依赖升级批次上修 `glob@^15.0.14`。
  2. 月度 `deep` UI / 安全基线审计逾期（`lastDeepAudit = 2026-12-05`，月度任务 `enabled: false`）；建议尽快补跑并恢复调度，本次发布不阻断。
  3. API 差分 74 个声明文件内容变化（无破坏项）需在正式发布 preflight 人工复核（[发布预备](./2027-01-02-release-readiness.md) §4）。
  4. `docs/release-notes/1.9.2.md` 与 `index.md` 条目尚未落盘（草案见发布预备 §5），授权发布后创建。
  5. 1.9.2 `downstream-compat` 真实 run 须待发布后由 Release 自动 dispatch；本轮未手动触发 workflow。
  6. Phase 70 登记声明「不发布、不预排 1.9.2」；本次发布须用户明确覆盖该阶段声明（[发布预备](./2027-01-02-release-readiness.md) §1 / §7）。

## 7. 未覆盖边界与证据

- **未执行**：`git tag`、`Release` / `pnpm release` / `npm publish` / 实际发布、任何 `workflow_dispatch`、`deep` 全矩阵 / 真机 / Firefox·WebKit 本轮复核、正式 `api-diff` 逐文件人工复核、下游 1.9.2 真实兼容 run（未发布）。
- **本地全量 E2E 中断说明**：在容器内尝试复跑 9 project E2E 时（`PLAYWRIGHT_WORKERS=8` 与三片并发两种方式）CPU 饱和（load average 13–27），时序敏感用例超时 / 失败，故中断且**不计入结论**；改以 2027-01-02 官方 Weekly Regression run `53263348473`（`6b44abe3`，与 HEAD 代码树相同）为准，并在本地复跑其余周回归项作为交叉印证。
- **证据**：`/tmp/opencode/p70-release/`（`weekly-core.log`、`test-visual-3bd8.log`、`test-gallery-3bd8.log`、`capture-styles.log`、`consumer-impact-3bd8a0e5.json`、`ui-audit-preflight.log`、`npm-audit.log`、`e2e-all.log`（中断记录））；`test-results/ui-audit/2027-01-02-preflight/`；官方 Weekly Regression run `53263348473`；push CI runs `53270312130` / `53270312061` / `53270312102` / `53270309228`。
- **Review Gate**：独立审查工件 `artifacts/review-gate/2027-01-02-preflight-audit-review.md`（结论以工件为准）。
