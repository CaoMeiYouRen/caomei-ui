# 周审计（UI standard 定向 + 安全专项）：2027-01-01

## 1. 结论

- 本轮为 **Phase 69 收口 + `1.9.1` 发布后的周审计**（非发版前审计）：UI 定向审计 `standard` + 安全专项（依赖 / 供应链面）+ 治理巡检。覆盖范围内**未发现 blocker 与产品级 warning**，结论 **Pass（standard 定向范围）**；新增 1 项**安全 warning**（开发作用域 `glob@14.0.9` 的 medium / low 两条 Dependabot 告警，非发布阻断，见 §5 / §6）。`deep` 全矩阵与真机未覆盖，见 §7。
- **本轮有 `src/` 改动**（5 文件），故按 [审计规范](../../standards/audit.md) §3 执行 UI 定向审计，而非仅轻量巡检：`form-item.vue` 标签点击跳过隐藏控件（`c5116bc1`）、`reka-ui` 升至 2.13.1 并适配 Tabs 键盘导航测试时序（`4e48e782`）及其单测 / 文档。
- **UI 审计**：真实 Chromium 矩阵 8 页 × 4 格 = **32 格**：0 横向溢出、0 console error / pageerror / HTTP ≥ 400、32 次 axe（WCAG 2 A/AA + 2.1 A/AA）**0 违规**；真实浏览器交互探针覆盖「FormItem 标签点击聚焦可见 Select 触发器」与「Tabs 真实按键 `End` / `Home` / `ArrowRight`」；定向 E2E 30 passed；`test:visual` 73 passed 且未改动任何视觉基线；定向单测 369 passed（相关组件族）+ 22 passed（form / select / tabs）。
- **安全审计**：`pnpm check:security-alerts` exit 0（`critical 0 / high 0 / medium 1 / low 1 / note 0（open 2 / dismissed 0）`，0 项豁免）；open Dependabot 2 项均落在开发作用域 `glob@14.0.9`；`pnpm audit --prod` 无已知漏洞，`pnpm audit --audit-level moderate` exit 1（2 项，均为 dev 链）；Code Scanning open 0；本周无 workflow / 脚本 / 密钥 / 输入处理改动，本周 high 级告警修复（含 `ws` / `js-yaml`）已逐项核对解析版本；`pnpm check:audit-gate` 通过。
- **治理巡检**：`pnpm verify:static` exit 0、`pnpm governance:check` exit 0、`pnpm docs:build` exit 0（72.13s）。
- **状态**：`lastUiAudit` 与 `lastSecurityAudit` 更新为 `2027-01-01` / `standard` / `pass` / `4e48e782…`；`nextAudit` = `2027-01-08`；**未更新** `lastReleaseUiAudit`（仍 2026-12-26，本轮非发版前审计）；`lastDeepAudit` 维持 `2026-12-05`；既有 findings 状态不变，新增 `SEC-W01`（warning / open / `releaseBlocking: false`）。

## 2. 范围与基线

- **基线**：上次周审计 `2026-12-26`（revision `9b381b1e672756e0d28cfd6bcebf2dc21126ff4f`）→ 本轮 `4e48e782a0834436be4f76635c9a571e308aa306`；基线 `4e48e782` 与上游同步（领先计数 0），工作区干净。
- **变更统计**：`git log --since=2026-12-26T00:00:00+08:00 --oneline 4e48e782` = 26 条（含上次审计基线之前同日提交），加 `-- src docs .github` 过滤 = 14 条；审计基线区间 `git log --oneline 9b381b1e..4e48e782` = **22 条提交**，`git diff --stat 9b381b1e..4e48e782` = **43 文件 / +1563 −466**，其中 `src` + `docs` + `.github` = **35 文件**。
- **变更面**：
  - `src/`（5 文件 / 2 提交）：`components/form/form-item.vue`（`resolveControl()` 遍历候选并跳过 `aria-hidden="true"` / `hidden` / `inert` 自身或祖先，`c5116bc1`）、`components/form/types.ts`（`labelFocus` JSDoc 同步）、`components/form/form-item-label-focus.test.ts`（新增）、`components/select/select.required.test.ts`（新增 FormItem + Select 组合用例）、`components/tabs/tabs.test.ts`（reka-ui 2.13 触发器宏任务级应答去重，补跨宏任务等待与焦点断言，`4e48e782`）。
  - 依赖：运行时 `reka-ui` 2.12.0 → **2.13.1**、`@tanstack/vue-table` 9.3.4 → 9.3.8、`@lucide/vue`（lockfile 解析）1.94.0 → 1.96.0（manifest 范围 `^1.48.0` 未变）；开发作用域 `vite` 8.4.5 → 8.4.6、`stylelint` 18.2.0 → 18.3.0、`unplugin-vue` 8.0.1 → 8.1.0、`vue-component-meta` 3.4.4 → 3.4.5、`commitizen` 6.1.0 → 6.1.1、`stylelint-config-cmyr` 1.1.0 → 1.1.1；`pnpm-workspace.yaml` overrides：`ws@^8` → `^8.23.4`、`js-yaml` → `4.3.3`（`bd7a401f`），以及本周早前 `node-forge` → `^1.5.0`、`tar@^7` → `^8.2.2`、`minimatch@>=11.0.0 <11.0.25` → `^11.0.25`。
  - 文档：`docs/components/form.md` + `docs/i18n/en-US/components/form.md`（标签聚焦口径）、`docs/components/tree.md` + 英文版（`reka-ui@2.13.1` 锁版本表述）、`docs/design/architecture.md`（primitives 版本行）、`docs/plan/**`（backlog / roadmap / todo / recurring / drafts / 归档载体）、`docs/release-notes/1.9.1.md` + `index.md`、`docs/design/governance/**`。
  - **无** `.github/workflows/**`、`scripts/**` 改动；无新增运行时依赖（运行时依赖仍 8 项，仅版本号变化）。

## 3. UI 审计（`standard` 定向）

- **深度选择**：`standard`。改动面 = 组件交互语义（FormItem 标签聚焦）+ 依赖升级影响的组件面（reka-ui primitive 行为）+ 组件文档中英；未含排版 / 布局 / 主题系统级改动，故不取 `deep`。`ui-audit-depth = standard`，未覆盖面见 §7。
- **脚本与证据**：`test-results/ui-audit/2027-01-01/run-audit.mjs`（`HEAD_SHA=4e48e782…`）；原始证据 `report.json`、`summary.json`、`screens/`（32 张截图，gitignored）。
- **矩阵**：真实 Chromium headless（`--no-sandbox --disable-dev-shm-usage --no-zygote`），`deviceScaleFactor: 1`，`reducedMotion: 'reduce'`；页面 8 个：`/components/form`、`/en-US/components/form`、`/components/select`、`/components/tabs`、`/components/tree`、`/design/architecture`、`/plan/backlog`、`/release-notes/1.9.1`；视口 1440×900 / 390×844 × light / dark = **32 格**。
- **结果**：
  - 横向溢出 0 / 32；console error / pageerror / HTTP ≥ 400 = 0 / 32；`.vp-doc` 均渲染；明暗切换生效（body 背景 light `rgb(255, 255, 255)` / dark `rgb(27, 27, 31)`，暗色 `html.dark`）。
  - axe：32 次扫描（WCAG 2 A/AA + 2.1 A/AA，含 color-contrast）**0 违规**；对比度结论以 axe color-contrast 0 违规为准。
  - **观察（非缺陷）**：`/release-notes/1.9.1` 4 格自动 H1 检查报 `title` 为空——该发布说明正文无 H1（以 `## 1.9.1 主要改动` 起始，H2 / H3 结构完整），axe 未报违规（WCAG 2 不要求 H1），属发布说明载体现状，未修改。
  - 组件面：`/components/form` / `form-en` / `select` / `tabs` / `tree` 共 20 格，0 溢出 / 0 错误 / axe 0 违规。
- **交互验证（真实浏览器）**：
  - **FormItem 标签点击（`c5116bc1`）**：`/components/form` 首个含 `CaomeiSelect` 的 `FormItem`，点击「水果」标签后 `document.activeElement` = `button.caomei-field.caomei-select`（`role="combobox"`，文本「苹果」），**非**隐藏原生 `select`；点击前 `activeElement` = `body`。焦点可见性同步成立：字段边框 `rgb(138, 139, 141)` → `rgb(26, 26, 26)`、`box-shadow` `none` → `color(srgb 0.101961 0.101961 0.101961 / 0.12) 0px 0px 0px 2px`（1440 light）；`rgb(103, 103, 106)` → `rgb(245, 245, 245)`（390 dark）。
  - **Tabs 键盘导航（`reka-ui` 2.13.1）**：`/components/tabs` 真实按键序列 `End` → 末项 `aria-selected="true"` 且焦点在「团队」；`Home` → 首项；`ArrowRight` → 次项；`End` + `Home` 连按 160ms 后回到首项（1440 light / 390 dark 两格一致），未复现「第二次按键激活被抑制」。
  - **定向 E2E**：`pnpm exec playwright test test/e2e/form.e2e.ts test/e2e/tabs-indicator.e2e.ts` → **30 passed（55.8s）**，含「点击 FormItem 标签聚焦可见 Select 触发器而非隐藏原生 select」与 Tab 激活指示条像素级断言。
  - **定向单测**：`vitest run` form / select / tabs 3 文件 **22 passed**；相关组件族（combobox / multi-select / auto-complete / input-number / select / dialog / drawer / `_shared` 隔离与 `open-state-inert`）13 文件 **369 passed**。
- **视觉基线**：`pnpm -s test:visual` → **73 passed（4.3m）**；未更新任何 `test/visual/__screenshots__/**`，无漂移。输出中 `[CaomeiChart] 未找到可选依赖 vue-echarts` 为夹具按设计未安装可选 peer 的既有环境提示，非视觉漂移。
- **依赖行为变更逐条核对**（`reka-ui` 2.13.0 / 2.13.1 上游 release 说明）：
  - NumberField 与外围 `Field` 联动 → 本库未引入 Reka `Field*` primitives（`src/` 无命中），不适用；
  - Combobox 打开时不再隐藏页面其余部分 → 本库由自身 `useOpenStateIsolation`（`src/components/combobox/combobox.vue:228`）承接 `inert`，相关单测通过；
  - Escape 关闭层调用 `preventDefault()` → 本库 `tour.vue:244` / `auto-complete.vue:364` 已按 `event.defaultPrevented` 跳过，语义一致；
  - DateField / DatePicker 保留非法日 → 本库 `DatePicker` 基于 Popover + Calendar 组合（`reka-ui` 未导出 `DatePicker*` 命中），不适用；
  - Tabs 触发器宏任务级应答去重 → 见上「Tabs 键盘导航」真实按键探针，用户按键节奏跨宏任务，行为正常。

## 4. 治理巡检

- `pnpm verify:static` → exit 0（`lint:check` / `lint:css:check` / `lint:md:check` / `typecheck` / `typecheck:docs`）。
- `pnpm governance:check` → exit 0（含 `docs:check`、契约与归档守卫、demo 注册表、示例字段标签、示例外链图片、行数阈值；`ref-attr-guard` 无相关文件变更跳过）。
- `pnpm check:audit-gate` → 通过（最近发版前 UI 审计 2026-12-26；发布阻断项 0）。
- `pnpm -s docs:build` → exit 0（72.13s）。
- `pnpm -s check:licenses` → 通过（告警：`THIRD-PARTY-LICENSES:729` 条目标题 `reka-ui@2.12.0` 与安装版本 2.13.1 不一致；按 [GitHub 协作规范](../../standards/github-collaboration.md) §2 许可台账不阻塞版本升级，标题由发布链 `prepare` 阶段 `sync-license-titles.mjs` 同步，本轮记录不修改）。
- `pnpm -s check:dependabot-policy` → 通过。
- 文档站结构：本周新增 `docs/release-notes/1.9.1.md` 已进 `index.md` 且 `docs:check` 链接检查通过；Phase 69 归档载体与 `docs/plan/archive/index.md` 一致（`governance:check` 覆盖归档索引与计数守卫）。

## 5. 安全审计（专项 · 依赖 / 供应链面）

- **触发**：本周触及依赖与 overrides（运行时 `reka-ui` / `@tanstack/vue-table` / `@lucide/vue`，开发作用域与 5 项安全 overrides）；**未触及** `.github/workflows/**`、`scripts/**`、密钥与输入处理。
- **告警台账**：
  - `pnpm check:security-alerts` → exit 0：`repo=CaoMeiYouRen/caomei-ui`，`critical 0 / high 0 / medium 1 / low 1 / note 0（open 2 / dismissed 0）`，0 项豁免。**执行口径说明**：shell 环境变量 `SECURITY_ALERTS_TOKEN` 未设置，脚本按 `scripts/shared/env.mjs` 加载仓库根 `.env.local` 后完成查询（日志含真实 repo 与分级计数），故记为**已执行并通过**，未写成「未执行」；无 critical / high 阻塞。
  - `pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` → exit 1：2 项（1 low / 1 moderate），均为 `glob@14.0.9`，三条路径全部开发作用域：`.>@lint-md/cli>glob`、`.>@vue/test-utils>js-beautify>glob`、`.>nuxt>@nuxt/nitro-server>nitropack>@vercel/nft>glob`。
  - `pnpm audit --prod --audit-level low` → `No known vulnerabilities found`（运行时作用域 0）。
  - 只读 `gh api repos/CaoMeiYouRen/caomei-ui/dependabot/alerts?state=open` → 2 条：`#100` medium `GHSA-ph72-6qx5-m2gq`（`glob >=10.4.0 <=15.0.4`，修复版 `15.0.5`）、`#103` low `GHSA-w4g8-mp59-hhc3`（`glob >=9.2.0 <15.0.14`，修复版 `15.0.14`）；`code-scanning/alerts?state=open` → 0；`state=dismissed` → 0。
  - 豁免台账 `.github/security-alerts-exemptions.json` = `{"exemptions": []}`；未 dismiss / 忽略任何告警，未打印 token。
- **修复类复验（D 类，解析版本核对）**：`pnpm why` 与 `pnpm-lock.yaml` 实测 —— `ws@8.23.4`（`pnpm-lock.yaml:36` override `ws@^8: ^8.23.4`）、`js-yaml@4.3.3`（`:4867`）、`tar@8.2.3`、`minimatch@11.0.28` / `11.0.30`、`node-forge@1.5.0`、`domutils@4.1.2`；上述包均不再出现在 `pnpm audit --audit-level moderate` 结果中，据此判定本周 high 级告警修复生效；剩余 2 项为本周新增（`glob`），属可暂缓档。
- **权限 / 供应链 / 密钥**：本周无 workflow 与脚本改动；工作流权限逐项复核无变化（`downstream-compat.yml` / `security-alerts.yml` / `test.yml` 为 `contents: read`；`regression-weekly.yml` 为 `contents: read` + `security-events: read`；`docs.yml` 为 `contents: read` + `pages: write` + `id-token: write`；`release.yml` 的 `release` job 为 `id-token: write` + `contents: write` + `issues: write` + `pull-requests: write` + `actions: read`，`dispatch-downstream` job 为 `actions: write` + `contents: read`）；无 `pull_request_target`；`git ls-files` 无被跟踪 `.env*`；跟踪文件未命中 `ghp_` / `github_pat_` / `npm_` / `sk-` token 形态；本轮命令未输出真实 token 或下游私有数据。
- **发布门禁口径**：`pnpm check:audit-gate` 通过（tier `important` / `externalExposure` `public-web`；`lastReleaseUiAudit` 2026-12-26 / pass / standard；发布阻断项 0）。本轮未发布、未 push、未触发 release / tag / `workflow_dispatch`。

## 6. findings

| 编号 | 级别 | 状态 | releaseBlocking | 位置 / 证据 | 说明 |
| :--- | :--- | :--- | :---: | :--- | :--- |
| SEC-W01 | warning | open | 否 | `gh api` Dependabot `#100` `GHSA-ph72-6qx5-m2gq`（medium，`glob >=10.4.0 <=15.0.4`，修复 `>=15.0.5`）；`#103` `GHSA-w4g8-mp59-hhc3`（low，`glob >=9.2.0 <15.0.14`，修复 `>=15.0.14`）；`pnpm-lock.yaml:4383` `glob@14.0.9` | 三条传递链全部开发作用域（`@lint-md/cli` / `@vue/test-utils→js-beautify` / `nuxt→nitropack→@vercel/nft`）。按 [安全规范](../../standards/security.md) 仅 critical / high 阻断，medium / low 可暂缓，`check:security-alerts` exit 0。修复路径 = `pnpm-workspace.yaml` 的 `glob@^14` 上修至 `^15.0.14`（跨大版本），由依赖修复 / 升级流程执行，不在本轮审计内改依赖。 |

- 无新增 blocker；既有 `UI-B01` / `UI-B02` / `UI-W01` ~ `UI-W05` 维持 `verified`（本轮未触及对应修复面）。
- 建议项（suggest，不入机读状态）：`THIRD-PARTY-LICENSES:729` 标题版本 `reka-ui@2.12.0` 落后于安装版本 2.13.1，按规范由发布链同步。
- 治理观察（非产品缺陷，不入 findings 数组）：今日 `2027-01-01` 为 [审计规范](../../standards/audit.md) §2 的月度审计日（需至少一次 `deep` UI 审计 + 安全基线复核），但调度中「caomei-ui 月度深度审计」任务为 `enabled: false`（`schedule.list` 读取），本轮周任务只覆盖 `standard` 定向范围；`lastDeepAudit` 维持 `2026-12-05`。

## 7. 未覆盖边界

- 本轮为 `standard` 定向，未执行 `deep` 全矩阵：320 / 360 / 768 / 834 / 1024 / 1536 / 1920 视口、RTL、全部组件逐页截图、长文案语言、全部主题预设组合未覆盖；组件视觉由既有 `test:visual` 73 项基线覆盖，未新增 / 重采基线。
- 真实浏览器文档矩阵覆盖 8 页（本周变更文档页 + form / select / tabs / tree 组件页），未逐页遍历其余文档页；其余由 `docs:check` 与构建期链接检查覆盖。
- 未执行真机（iOS `dvh` / 触摸惯性 / 软键盘 / 读屏）与跨内核（Firefox / WebKit）本轮复核；未校验 GitHub 仓库外部设置 / 分支保护。
- 未执行 `regression-weekly.yml` 全量等价：本轮未跑 `test:coverage` / `verify:release` 全量、E2E Test 9 project 全量、`test:e2e:gallery` / `capture:styles`；已执行 `verify:static`、定向单测、`test:visual`、`test/e2e/form.e2e.ts` + `tabs-indicator.e2e.ts`、`docs:build`、`governance:check`。未触发 GitHub `workflow_dispatch`。
- **月度 `deep` 审计未执行**（见 §6 治理观察）：`lastDeepAudit` 仍为 `2026-12-05`，`nextAudit` 仅代表下一次周审计日期；需启用月度任务或手动执行一次 `deep` 审计。
- 未修改源码 / 依赖 / Backlog 裁决；未 push / 发布 / 触发 workflow；未修改下游仓库；未执行 Downstream Compat 真实 run。

## 8. 证据与复跑

- 原始证据（gitignored）：
  - `test-results/ui-audit/2027-01-01/`：`run-audit.mjs`、`report.json`、`summary.json`、`screens/`（32 张）；`interactive-probe.mjs` + `interactive-probe.json`（Tabs 真实按键 + 标签点击）；`label-focus-probe.mjs` + `label-focus-probe.json`（FormItem 标签点击 Select 焦点与焦点可见性）。
  - 日志（容器临时路径 `/tmp/opencode/20270101/`）：`docsbuild.log`、`verify-static.log`、`governance.log`、`security-alerts.log`、`npm-audit.log`、`audit-gate.log`、`ui-audit.log`、`interactive-probe.log`、`label-focus-probe.log`、`e2e-form-tabs.log`、`test-visual.log`。
- 复跑命令：

```bash
pnpm -s docs:build
HEAD_SHA=$(git rev-parse HEAD) node test-results/ui-audit/2027-01-01/run-audit.mjs
HEAD_SHA=$(git rev-parse HEAD) node test-results/ui-audit/2027-01-01/interactive-probe.mjs
HEAD_SHA=$(git rev-parse HEAD) node test-results/ui-audit/2027-01-01/label-focus-probe.mjs
pnpm exec playwright test test/e2e/form.e2e.ts test/e2e/tabs-indicator.e2e.ts
pnpm -s test:visual
pnpm -s verify:static && pnpm -s governance:check
pnpm -s check:security-alerts
pnpm audit --registry=https://registry.npmjs.org --audit-level moderate   # 预期 exit 1：2 项 dev 链 glob@14.0.9（见 §5 / §6）
pnpm audit --prod --audit-level low
pnpm -s check:audit-gate
```

- 关联记录：[2026-12-26 周审计](./2026-12-26-weekly-audit.md)、[2026-12-31 打磨批次（FormItem 标签聚焦）](./2026-12-31-polish-form-item-label-focus.md)、[Phase 69 归档批次](./2026-12-30-phase69-archive.md)、[2026-12-26 发版前 UI 审计](./2026-12-26-release-ui-audit.md)。
