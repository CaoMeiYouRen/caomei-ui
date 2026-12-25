# 周审计（UI standard 定向 + 安全专项）：2026-12-25

## 1. 结论

- 本轮为**周审计**（非发版前审计）：UI 定向审计 `standard` 深度 + 安全专项。覆盖范围内未发现 blocker / warning，结论 **Pass（standard 定向范围）**；`deep` 全矩阵未覆盖，见 §6。
- UI：本周源码仅涉及 Button reduced-motion 加载指示（`beb4415e`）与 DataTable `setPageSize` 每页条数回写（`9747cf5b`）；真实 Chromium 定向矩阵与夹具复核未发现横向溢出、控制台错误或交互回归。
- 安全：`pnpm check:security-alerts` 实际查询通过（无 critical / high 阻断，豁免台账为空）；`pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` 无已知漏洞。本周 `ce19cc89` 将 `domutils` 收敛至 4.1.2，处理 GHSA-42h4-gpjh-8xhf / CVE-2026-145165（高危，removeSubsets 拒绝服务）；`pnpm why domutils` 复核仅存在 4.1.2（仅经 `stylelint-config-cmyr → postcss-html → htmlparser2` 开发链）。工作流、脚本与依赖改动未发现可确认安全缺陷。
- 状态：`lastUiAudit` 与 `lastSecurityAudit` 更新为 `2026-12-25` / `standard` / `pass` / `8058c086`；`nextAudit` = `2027-01-01`。**未更新** `lastReleaseUiAudit`（本轮非发版前审计）；`findings` 既有 `verified` 条目维持不变。

## 2. 范围与基线

- 基线：上次 UI 审计 `2026-12-20` 发版前审计（revision `6f9df253ce6fe035318d3eaf2f30c94a2b98b3e6`）→ 本轮 `8058c086a6e34c65e4a06b9558dff1e7177ce9de`。`nextAudit` 原值 `2026-12-25` 当日执行。
- 变更统计：`git log 6f9df253..8058c086 --oneline -- src docs .github` 共 28 个提交；全量 `git log 6f9df253..8058c086 --oneline` 共 44 个提交；`git diff --name-only 6f9df253..8058c086` 共 76 个文件。
- 源码面：`git diff --name-only 6f9df253..8058c086 -- src` 仅涉及 Button / DataTable 及其测试：Button 在 `prefers-reduced-motion: reduce` 下加载指示改为静态虚线环 + 中心点（保留 `aria-busy` 与禁用语义）；DataTable 非受控分页下 `setPageSize` 识别父级 `v-model:rows` 同值回写的同源回声，避免重复触发 `page` 事件。无 `docs/examples`、主题 / 样式 / locale 变更。
- 文档面：`docs/components/{button,data-table,dialog,message,password,progress-spinner,toast}.md` 与对应 en-US 页、`docs/guide/{installation,overriding-styles,primevue-migration,release,vuetify-migration}.md` 与对应 en-US 页、`docs/release-notes/1.9.0*.md`，均为 recipe / 迁移与版本说明文本；另有 Phase 67 登记 / 归档与下游反馈治理记录。
- 安全面：`.github/workflows/todo.yml` 移除（去掉 TODO to Issue 及 `issues: write` 用途）；`.github/workflows/downstream-compat.yml` 增加 `caomei-todo`（仅 `typecheck` + `build`，未覆盖项按注记登记）；`.github/workflows/test.yml` 登记 `test/e2e/data-table-pagination.e2e.ts`；依赖补丁 / 升级（`@tanstack/vue-table`、`@playwright/test`、`vitest` / `@vitest/coverage-v8`、`eslint-config-cmyr`、`semantic-release-cmyr-config`、`fontkit`、`vue` 等）、`domutils` override；`engines.node` 改为 `^22.13.0 || >=24`；`scripts/release/generate-changelog.mjs` 移除自定义 `headerPattern`（改用上游 preset）并保留 issuePrefixes 防误链补丁。

## 3. 覆盖矩阵与实测

矩阵：真实 Chromium（headless，`--no-sandbox --disable-dev-shm-usage --no-zygote`、`deviceScaleFactor: 1`、`reducedMotion: 'reduce'`）；文档站 `pnpm docs:build` 产物经 `vitepress preview` 提供，夹具经 Vite fixture 提供。

| 面 | 符号 / 读数 | 结论 |
| :--- | :--- | :--- |
| 文档页（button / data-table / overriding-styles；zh / en-US；390 / 768 / 1440；light / dark） | 横向溢出 0；console error / pageerror / HTTP ≥ 400 为 0；标题与 `.vp-doc` 正常渲染 | 通过 |
| Button reduced-motion（文档示例，zh / en） | 点击加载后 `aria-busy="true"`、按钮禁用；spinner 为虚线环 + `::after` 中心点（`3.5px`）；动画名 `caomei-demo-spin` 为文档站 `motion.css` 演示区 opt-in 恢复（既有行为，见浏览器实操 §5） | 通过 |
| Button reduced-motion（夹具，390 / 768 / 1440 × light / dark） | reduce：`animation-name: none`、`border-top-style: dashed`、中心点 `3.5px`、`aria-busy="true"`；normal：`border-top-style: solid`、动画 `caomei-button-spin-*`、`::after content: none`；`#button-contrast` 受检单元满足下界 | 通过 |
| DataTable 每页条数（文档示例，zh / en；390 / 768 / 1440；light / dark） | 切换每页 10 后提示由「第 1 页，每页 5 条」→「第 1 页，每页 10 条」（en 为 `Page 1, 5 rows per page` → `10`），表格行数 10 | 通过 |
| DataTable 每页条数（夹具，390 / 768 / 1440 × light / dark） | 切换每页 5 后 `rows` 为 `5`、`pages` 为 `1/5/0/3`、行数 5；console error / pageerror 为 0 | 通过 |
| axe（WCAG 2 A/AA + 2.1 A/AA，`.vp-doc`；3 页 × zh / en × 1440 light / 390 dark） | 违规 0 | 通过 |
| 定向单测 | `pnpm exec vitest run src/components/button/button.test.ts src/components/data-table/data-table.pagination.test.ts src/components/data-table/data-table.features.test.ts` → exit 0（全绿） | 通过 |
| 定向 E2E（desktop） | `pnpm exec playwright test test/e2e/button-states.e2e.ts test/e2e/data-table-pagination.e2e.ts --project=desktop` → exit 0（全绿） | 通过 |
| 文档构建 | `pnpm docs:build` → exit 0 | 通过 |

### 3.1 实测要点

- Button：reduced-motion 下 `animation-name: none`、`border-top-style: dashed`、`border-top-color` 随文字色（light `rgb(255, 255, 255)` / dark `rgb(11, 11, 13)` 对应实底 primary 按钮）、`::after` 中心点 `3.5px`、`aria-busy="true"`；普通模式 `border-top-style: solid`、动画名 `caomei-button-spin-*`、`::after content: none`。几何与状态反馈未受影响。
- DataTable：夹具切每页 5 后 `#data-table-pagination-rows` 为 `5`、`#data-table-pagination-pages` 为 `1/5/0/3`、渲染行数 5；文档示例切每页 10 后提示与行数同步为 10，未出现重复事件表现或错误。
- 文档站演示区在 reduced-motion 下由 `motion.css` 对 spinner 恢复动画（`caomei-demo-spin`），组件层 `animation-name: none` 由夹具断言；非组件缺陷。

## 4. 安全专项

- `pnpm check:security-alerts`（读取 `.env.local` 中 `SECURITY_ALERTS_TOKEN` 实际调用 GitHub API）→ exit 0：无 critical / high 阻断，0 项豁免，`.github/security-alerts-exemptions.json` 为空。
- `pnpm audit --registry=https://registry.npmjs.org --audit-level moderate` → `No known vulnerabilities found`。
- `domutils` 告警修复复核：`ce19cc89` 在 `pnpm-workspace.yaml` / `pnpm-lock.yaml` 新增 `domutils@<4.1.0: ^4.1.2` override；`pnpm why domutils` 复核仅存在 `domutils@4.1.2`（`stylelint-config-cmyr → postcss-html → htmlparser2 → domutils`，开发作用域）；无 domutils 3.x 残留。
- 工作流：`.github/workflows/*.yml` 的 `uses` 均钉定版本标签（无 `@main` / `@master` / 分支引用）；`todo.yml` 删除后不再使用 `alstr/todo-to-issue-action@v5` 与 `issues: write`；`downstream-compat.yml` 新增下游条目只执行 `typecheck` + `build`，未引入新密钥或外部输入面；`test.yml` 仅在既有 PR data-display 清单登记新 spec。
- 密钥与忽略规则：仓库无被跟踪的 `.env*` 文件；`.env.local` 命中 `.gitignore:17` 的 `.env.*`；本周 diff 未发现硬编码密钥 / token；`.github/security-alerts-exemptions.json` 无豁免条目。
- 脚本与输入：`scripts/release/generate-changelog.mjs` 删除与上游 preset 重复的 `headerPattern` 覆盖，保留 `issuePrefixes` 防无效链接补丁；无新增 `eval` / `new Function` / 用户可控执行或外部请求面。
- 依赖与供应链：本周为 Dependabot 升级与 `domutils` 安全收敛，无新运行时依赖；`pnpm governance:check` 含 `check:licenses`、`check:dependabot-policy` 均通过。

## 5. Findings

本轮未产生新的 blocker / warning / suggest，`audit-state.json` 的 `findings.blockers`（`UI-B01` / `UI-B02`）与 `findings.warnings`（`UI-W01` ~ `UI-W05`）保持 `verified`，未改动其状态或证据。`domutils` 高危告警已在本周修复并经 `pnpm check:security-alerts` / `pnpm audit` / `pnpm why domutils` 复核，无需登记新 finding。未发现需要登记 [Backlog](../../plan/backlog.md) 或 [待办事项](../../plan/todo.md) 的新发布阻断项。

## 6. 未覆盖边界

- 本轮为 `standard` 定向审计，未执行 `deep` 全矩阵：320 / 360 / 1024 / 1536 / 1920 视口、RTL、全部组件逐页截图、长文案语言、主题预设组合与 `prefers-reduced-motion` 全站双上下文。
- 浏览器矩阵与 axe 抽检仅覆盖本周源码变动组件页（button / data-table）与 `overriding-styles` 指南；其余本周变更文档页（dialog / message / password / progress-spinner / toast 及迁移 / 发布指南）由 `pnpm governance:check`（含 `docs:check`）覆盖构建、链接、结构、示例引用与矩阵计数，未逐页重跑浏览器矩阵。
- 未运行全量单测、全量 E2E 与 `pnpm test:visual` 视觉回归；定向 E2E 仅执行 desktop project，其余 project / 内核由 CI 或周回归承担。
- 未做真机核验（iOS `dvh` / 触摸惯性 / 软键盘 / 读屏）与下游项目集成回归；未校验 GitHub 外部仓库设置 / 分支保护。
- 文档演示区 reduced-motion 下 spinner 受 `motion.css` opt-in 恢复动画，属文档站既定行为；组件层 `animation-name: none` 由夹具断言。

## 7. 证据

- 原始证据目录（gitignored）：`test-results/ui-audit/2026-12-25/`：`report.json`（文档矩阵 / 按钮加载交互 / 分页交互 / 夹具 / axe）、`summary.json`、`run-audit.mjs`、`run.log`、`unit.log`、`e2e.log`、`docs-build.log`、`screens/`（各矩阵格与交互截图）。
- 复跑命令：

```bash
HEAD_SHA=8058c086a6e34c65e4a06b9558dff1e7177ce9de node test-results/ui-audit/2026-12-25/run-audit.mjs
pnpm exec vitest run src/components/button/button.test.ts src/components/data-table/data-table.pagination.test.ts src/components/data-table/data-table.features.test.ts
pnpm exec playwright test test/e2e/button-states.e2e.ts test/e2e/data-table-pagination.e2e.ts --project=desktop
```

- 治理门禁：`pnpm governance:check` exit 0（含 `docs:check`、`check:docs-git-revision`、`check:governance-counts`）；`pnpm check:audit-gate` 通过（最近发版前 UI 审计 2026-12-20）；`pnpm lint:md:check`、`pnpm check:governance-records`、`pnpm check:ai-asset-links` 通过。
- 关联记录：[2026-12-20 发版前 UI 审计](./2026-12-20-release-ui-audit.md)、[2026-12-18 周审计](./2026-12-18-weekly-audit.md)、[2026-12-22 Phase 67 归档](./2026-12-22-phase67-archive.md)。
