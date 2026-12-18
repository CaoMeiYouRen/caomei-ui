# 周审计（UI standard 定向 + 安全专项）：2026-12-18

## 1. 结论

- 本轮为**周审计**（非发版前审计）：UI 定向审计 `standard` 深度 + 安全专项。覆盖面内未发现 blocker，结论 **Pass（standard 定向范围）**；`deep` 全矩阵未覆盖，见 §6。
- UI：本周涉及文本录入中性焦点、浮层自动层级内核、InputNumber 动态按钮宽、Picker 有界自动行数、TimePicker 滚轮等宽、Collapsible / NavigationMenu / Descriptions / Tree / TreeVirtualizer / VirtualList / Rating / Card / Message / Cascader / Calendar / Dialog 等改动；真实 Chromium 定向矩阵未发现横向溢出、控制台错误或交互回归。另在 axe 抽检中记录 2 项**既有** docs / 组件可访问名 follow-up（非发布阻断，见 §5）。
- 安全：`pnpm check:security-alerts` 实际查询通过（critical / high / medium / low / note 全为 0，open / dismissed 均为 0）；`pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` 无已知漏洞。本周新增依赖升级、脚本守卫与工作流改动未发现可确认安全缺陷。
- 状态：`lastUiAudit` 更新为 `2026-12-18` / `standard` / `pass` / `9eef7f6d`；`lastSecurityAudit` 同步更新为 `2026-12-18` / `standard` / `pass` / `9eef7f6d`；`nextAudit` = `2026-12-25`。**未更新** `lastReleaseUiAudit`（本轮非发版前审计）。

## 2. 范围与基线

- 基线：上次 UI 审计 `2026-12-12` 发版前审计（revision `4df3dc6d`）→ 本轮 `9eef7f6d`。
- 变更统计：`git log --since=2026-12-12T00:00:00+08:00 --oneline -- src docs .github` 共 113 个提交；`git log 4df3dc6d..9eef7f6d --oneline -- src docs .github` 共 111 个提交；`git diff --name-only 4df3dc6d..9eef7f6d` 共 363 个文件。
- UI 重点面（本周 diff）：中性焦点 / 字段外壳与段位、浮层自动层级（Dialog / Drawer / ConfirmDialog 及 Select / Cascader / Popover 等锚定浮层）、InputNumber 步进按钮动态宽度（`c1e0eeed`）、Picker 有界自动可见行数（`657dc0d5`）、TimePicker 滚轮面板与字段等宽（`90fc2642` / `7d2452b0`）、Collapsible 内建箭头与标题容器（`66e32876`）、NavigationMenu 面板对齐（`73b9cdd5`）、Descriptions 窄容器纵向退让（`47a602c7`）、Tree 箭头只展开不选中与命中区（`1c4dc5f1`）、TreeVirtualizer 列表圆点移除（`47f962be`）、VirtualList 分组与粘性头（`e63ef569`）、Rating 整星 24px 命中区（`c18c98c8`）、Card `filled` 钩子（`dcfab63a`）、Message 图标对齐（`bfc91880`）、Cascader 面板收缩（`180d2065`）、Calendar hover token（`f4e640c0`），以及 VitePress 2 / Vite 8 升级后的文档站前门、组件页与中英示例。
- 安全重点面：`.github/dependabot.yml` 周期改 weekly、`.github/mergify.yml` 新增 dependfix 自动合并规则、`.github/workflows/regression-weekly.yml` E2E 按 project 分片与视觉 job 拆分、`.github/workflows/release.yml` 改为 `verify:release`、`.github/workflows/test.yml` 增加 `PLAYWRIGHT_WORKERS`、新增 `check-list-markers` / `check-e2e-ci-coverage` / `check-front-door` / `check-component-pages` 等脚本，以及依赖批量升级（VitePress 2 / Vite 8 / Playwright 1.66 / eslint-config 等）。

## 3. 覆盖矩阵与实测

矩阵：真实 Chromium（headless，`--no-sandbox --disable-dev-shm-usage --no-zygote`），`deviceScaleFactor: 1`、`reducedMotion: 'reduce'`；被测为本地文档站开发实例（包含中 / 英示例、light / dark 主题），共 100 个页面矩阵格。视口 390 / 768 / 1440（按页面面选子集），主题 light / dark，语言 zh / en（关键面 zh + en）。另在 E2E 夹具上验证嵌套浮层（390×844 / 1440×900 × light / dark）。

| 面 | 符号 / 读数（各适用格一致） | 结论 |
| :--- | :--- | :--- |
| Picker（zh / en） | `.caomei-picker` 高 118px；列高 108px（`clientHeight 108` / `scrollHeight 180`），`padding-block: 36px`；可见选项 3 项（中英）；选中项中心偏差 -1 ~ 0px | 通过 |
| InputNumber（zh / en） | 默认字段 192×36px；步进按钮宽 26.59px（高 34px）、`padding-inline: 0`、数值区宽 137px、`max-width: 192px`；按钮宽 ≥ 24px | 通过 |
| Input 中性焦点（zh / en） | light：字段边框 `rgb(26, 26, 26)` + `box-shadow ... 0 0 0 2px`（12% 文字色）；dark：边框 `rgb(245, 245, 245)` + 12% 柔光；原生输入 `outline-style: none`；非蓝色焦点；边框对底色对比度 light 17.40:1 / dark 18.04:1 | 通过 |
| Rating | 5 个 step 视觉盒 16×16px；`::after` 24×24px 居中；`elementFromPoint` 扫描证明命中范围覆盖中心 ±12px；整星 5 个 step 均带 `caomei-hit-target`；相邻星间距 9px | 通过 |
| NavigationMenu | 390 / 768 / 1440 展开态面板与触发器左缘 `alignDelta = 0px`，面板 192×127px，均在视口内；无横向溢出 | 通过 |
| TimePicker | wheel 模式字段 184×36px，打开面板 184×198px，宽度差 0、左缘差 0，滚轮列宽 36px；在视口内 | 通过 |
| Collapsible | 触发器高 45px，箭头 14×14px 且与标题垂直中线对齐（偏差 0px）；点击后 `aria-expanded=true`、箭头旋转 180°、内容展开正常 | 通过 |
| Descriptions | 390 / 768 / 1440 共 3 个示例：`dt` / `dd` 重叠 0；390 窄格条目最小纵向跨度 43px（纵向排布），宽格 21px（横向） | 通过 |
| Tree | 箭头视觉盒 14×16px，`::after` 命中区 24×24px；点击箭头展开/收起不改选中（demo 当前选中仍为 `button`）；`ArrowRight` 键盘可展开 | 通过 |
| TreeVirtualizer | 渲染项为 `div`（无 list bullet）；可见节点 5；无默认圆点 | 通过 |
| TreeVirtualizer / VirtualList 分组 | VirtualList 分组示例渲染分组头，滚动后出现 `caomei-virtual-list__sticky-header`（文本「分组 1」） | 通过 |
| Card | `filled` 背景 light `rgb(247, 247, 248)` / dark `rgb(23, 23, 26)`，与普通卡片背景有明确差异（5 个 filled 实例） | 通过 |
| Message | 3 条消息图标中心与标题首行中心偏差均为 0px | 通过 |
| Cascader | 打开面板宽 170px、单列宽 160px，面板随列内容收缩且在视口内 | 通过 |
| Calendar | 日期 hover 背景从透明变为 `color(srgb 0.899294 0.899294 0.902902)`（`bg-hover`） | 通过 |
| Dialog（文档示例） | 390 / 1440 打开：内容 358×162 / 480×162，内容与遮罩 `z-index` 1001 / 1000，遮罩覆盖视口，内容在视口内；真实点击后 Esc 关闭并归还焦点到触发器 | 通过 |
| 嵌套浮层（夹具） | 默认 Drawer 内容/遮罩 1001 / 1000；抽屉内 Dialog 自动分层为 1003 / 1002，父层保持 1001；中心命中 Dialog 内容；首次 Esc 只关上层，父层保留；四格一致 | 通过 |
| 文档站首页（zh / en） | 390 / 1440 × light / dark 无横向溢出、无外部溢出候选；整页 console error / pageerror 0 | 通过 |
| 全矩阵共性 | 100 格横向溢出 0；console error / pageerror 0；导航错误 0 | 通过 |

- 按钮键盘焦点（非文本控件）：`focus-visible` 命中，`outline: 2px solid rgb(37, 99, 235)`（保持品牌焦点环）。
- axe 抽检（`.vp-doc` 范围，WCAG 2 A/AA + 2.1 A/AA）：16 个改动页面中 14 个零违规；`input-number` 页命中 `label`（critical，3 处）、`cascader` 页命中 `label-content-name-mismatch`（serious，1 处），详见 §5。

## 4. 安全专项

- `pnpm check:security-alerts`（读取仓库根 `.env.local` 中 `SECURITY_ALERTS_TOKEN`，实际调用 GitHub API）：`critical 0 / high 0 / medium 0 / low 0 / note 0（open 0 / dismissed 0）`，exit 0。
- `pnpm audit --registry=https://registry.npmjs.org --audit-level moderate`：`No known vulnerabilities found`。
- 工作流：`.github/workflows/*.yml` 的 `uses` 均钉定版本（无 `@main` / `@master` / 分支引用）；`release.yml` 发布 job 权限为 `id-token: write` / `contents: write` / `issues: write` / `pull-requests: write` / `actions: read`，下游兼容 job 为 `actions: write` / `contents: read`；`test.yml` 与 `regression-weekly.yml` 为 `contents: read`（后者另含 `security-events: read`）。`manual-release` 与 `release.yml` 改用 `verify:release`，未引入新密钥或外部输入面。
- 密钥与忽略规则：仓库未跟踪任何 `.env*` 文件；`.env.local` 命中 `.gitignore` 的 `.env.*` 规则；本周 diff 未发现硬编码密钥 / token。
- 脚本：新增 / 修改的治理守卫脚本为只读校验逻辑；diff 中未新增 `eval` / `new Function` / 用户可控 `exec` / `spawn` 注入面（仅正则 `pattern.exec`）。
- 依赖：本周均为 Dependabot 升级（VitePress 2 / Vite 8 / Playwright 1.66 / eslint-config-cmyr 等）与自动合并规则调整；锁文件通过供应链策略检查；未新增运行时依赖。

## 5. Findings

本轮未产生新的 releaseBlocking finding，`audit-state.json` 既有 verified 条目维持不变。发现 2 项既有（非本周引入）可访问名 follow-up，已登记 `findings.warnings` 为 `UI-W04` / `UI-W05`（`releaseBlocking: false`），并于同日修复复验后置为 `verified`（见 §5.1）：

- **UI-W04（warning，verified）**：`docs/examples/input-number/format.vue:12-18` 的 3 个 `CaomeiInputNumber` 未设 `label` / `aria-label`，`/components/input-number` 页 axe `label` 规则报 3 处 critical；已在中文与英文示例中为 3 个输入补齐 `label`（映射 `aria-label`，不产生可见布局变化）。
- **UI-W05（warning，verified）**：`src/components/cascader/cascader.vue` 触发器在「显式 `label` + 非空 placeholder」时输出 `aria-label`（如「所在地区」）而不含可见占位文案（「请选择省市」），`/components/cascader` 页 axe `label-content-name-mismatch` 报 1 处 serious（`#reka-popover-trigger-*`）；现已将 `label` 与当前可见文案（占位或已选路径）合并为 `aria-label`，满足 WCAG 2.5.3 Label in Name，并同步中英文档与单测。

### 5.1 闭环复验（同日）

- 修复提交：`6fd6f56a fix(a11y): 修复 Cascader 与 InputNumber 示例可访问名`（6 文件 / +49 −7）。
- 修复前证据：`test-results/ui-audit/2026-12-18/axe.json`（input-number `label` critical 3 处；cascader `label-content-name-mismatch` serious 1 处）。
- 修复后证据：`test-results/ui-audit/2026-12-18/fix-verification.json` 与 `after-fix/` 截图；真实 Chromium 对 `/components/{input-number,cascader}` 及 `/en-US/...` 在 390 / 1440 × light / dark 共 16 格复跑全量 WCAG 2 A/AA + 2.1 A/AA：axe 违规 0、横向溢出 0、console error / pageerror 0。
- 读数：Cascader 触发器 `aria-label` 为「所在地区 请选择省市」/「Region Select a region」（占位 → 前缀 + 可见文本）；InputNumber 三个分组示例输入 `aria-label` 为「分组数字」/「无分组数字」/「金额（两位小数）」。
- 定向验证：`vitest run src/components/cascader/cascader.test.ts` 9 passed；`playwright test test/e2e/cascader-panel.e2e.ts --project=desktop` 5 passed；`lint:md:check`、`docs:check`、`typecheck`、`typecheck:docs` 通过。
- 状态：`findings.warnings` 的 `UI-W04` / `UI-W05` 置为 `verified`（`fixedIn` / `verifiedIn` = `6fd6f56a`），未影响发布门禁阻断项。

## 6. 未覆盖边界

- 本轮 UI 为 `standard` 定向范围（按周审计口径），未执行 `deep` 全矩阵：320 / 360 / 1024 / 1536 / 1920 视口、RTL、全部交互状态、全组件逐项截图、`prefers-reduced-motion` 双上下文与主题预设对比。
- 未在本次范围内重跑全量 `toHaveScreenshot` 视觉基线与全量 E2E；文档站以本地开发实例抽查，未覆盖 docs build 产物级差异。
- 未做真机核验（iOS `dvh`、触摸惯性、OTP 自动填充、读屏）与下游项目（`caomei-auth` / `momei` / `dependfix`）集成回归。
- axe 抽检仅覆盖 16 个改动页的 `.vp-doc` 范围（1440×1000、light），未覆盖全站页面、暗色主题与 390 移动视口；Cascader 同族字段触发器（Select / DatePicker / TimePicker 等）的标签与占位文案组合未逐页复测。
- 未校验外部 GitHub 仓库设置 / 分支保护 / 定时任务配置本身，仅审计工作流与脚本文件内容。

## 7. 证据

- 原始证据目录（gitignored）：`test-results/ui-audit/2026-12-18/`，包含 `report.json`（100 个页面矩阵格 + 4 个嵌套浮层格 + 按钮焦点）、`run.log`、`probe.mjs`、`probe2.mjs` / `probe2.out`、`probe3.mjs` / `probe3.out`、`axe-spot.mjs`、`axe.json` 与 `screens/` 下 104 张截图（页面整页 + 嵌套浮层）。
- 复跑命令：

```bash
pnpm docs:gen && pnpm exec vitepress dev docs --port 5173 --strictPort
pnpm exec vite --config test/e2e/fixtures/vite.config.ts
node test-results/ui-audit/2026-12-18/weekly-ui-audit.mjs
node test-results/ui-audit/2026-12-18/probe2.mjs
node test-results/ui-audit/2026-12-18/probe3.mjs
node test-results/ui-audit/2026-12-18/axe-spot.mjs
```

- 治理门禁：`pnpm governance:check` exit 0；`pnpm check:security-alerts` exit 0；`pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` 无已知漏洞；`pnpm check:audit-gate` 本轮更新前为通过。
- 关联记录：[2026-12-12 发版前 UI 审计](./2026-12-12-release-ui-audit.md)、[2026-12-11 周审计](./2026-12-11-weekly-audit.md)、[2026-12-14 UI 反馈复盘](./2026-12-14-ui-feedback-retrospective.md)、[2026-12-18 InputNumber 动态按钮宽](./2026-12-18-input-number-dynamic-button-width.md)、[2026-12-18 Picker 默认可视行数调整](./2026-12-18-picker-visible-rows.md)。
