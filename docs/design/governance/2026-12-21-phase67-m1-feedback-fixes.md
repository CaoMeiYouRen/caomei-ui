# Phase 67 M1：DataTable 分页回写修复与 Button 减动效加载指示

- **时间**：2026-12-21
- **条目**：Phase 67 M1-1（N7 `DataTable` `setPageSize` 双 `page` 修复与测试）、M1-2（N13 `Button` `reduced-motion` 加载指示）
- **输入**：[Phase 67 登记批次](./2026-12-21-phase67-registration.md) §2；[2026-12-21 下一阶段规划草案](../../plan/drafts/2026-12-21-next-stage-planning.md) M1
- **边界**：仅方案 A 的 M1 范围；不纳入 M4-2 面板重定位、不新增 N10/N11 API、不改下游仓库；本阶段不发布（D5）

## 1. M1-1：DataTable `setPageSize` 重复触发 `page`

### 1.1 根因与修复

- **复现**：非受控分页下切换每页条数时，`setPageSize` 先更新内部 `internalPagination`、抛出 `update:rows`，随后 `emitPage` 一次；父级 `v-model:rows` 把同值 `rows` 回写后，`watch([props.rows, props.totalRecords])` 再次触发 `emitPage`，导致同一轮切换发两次 `page`（`caomei-auth` 以 `rowsIntent` 绕过）。
- **修复**（`src/components/data-table/data-table.vue`）：增加 `pendingRowsEcho`（记录 `{ from, to }`）识别 `setPageSize` 自身的同值 `rows` 回写；watch 命中同源回声时跳过第二次 `emitPage`。受控分页（`page` prop 存在）不设置回声标志；父级未回写时通过 `nextTick` 清理标志，后续外部真实改变 `rows`/`totalRecords` 仍按既有语义触发一次 `emitPage` 并钳位页码。`update:rows` → `page` 顺序与载荷不变。
- **测试**：
  - 新文件 `src/components/data-table/data-table.pagination.test.ts`（2 例，原在 `data-table.features.test.ts` 的 `分页` describe 中会触发 `max-lines-per-function` 告警，拆出后保持逻辑等价）：父级 `v-model:rows` 回写只触发 1 次 `page`；外部 `totalRecords` / `rows` 变更仍各触发 1 次；父级不回写后外部同值 `rows` 变更仍触发 1 次。
  - 新 E2E `test/e2e/data-table-pagination.e2e.ts` + 夹具 `#data-table-pagination`（追加在 `<main>` 末尾）：真实 Chromium 切换每页条数后输出 `1/5/0/3`（仅 1 次）且无 `console.error` / `pageerror`；已登记到 `.github/workflows/test.yml` 的 Interactive E2E (data-display) PR 门禁清单（`check-e2e-ci-coverage` OK，106 spec / PR 57）。

## 2. M1-2：Button `reduced-motion` 加载指示

### 2.1 修复

- **现状**：`prefers-reduced-motion: reduce` 下 `.caomei-button__spinner` 仅 `animation: none`，静态缺口环难以被识别为加载。
- **修复**（`src/components/button/button.vue`）：减动效分支保留 `animation: none`、关闭过渡，改为静态虚线环 + `::after` 中心点（`currentcolor`），保留 `aria-busy="true"`、禁用态与可访问名；普通模式动画、尺寸、布局与静止/禁用规则不变。同步中英文 `button` 文档（`docs/components/button.md`、`docs/i18n/en-US/components/button.md`）。
- **测试**：`src/components/button/button.test.ts` 补源断言；`test/e2e/button-states.e2e.ts` 补真实浏览器计算样式断言——reduce 下 `animationName=none`、`borderTopStyle=dashed`、中心点可见、`aria-busy=true`；切回 `no-preference` 后动画名含 `caomei-button-spin`、`borderTopStyle=solid`、`::after` 无中心点（`content=none`）。原有按钮对比度/状态反馈 E2E 继续通过。

## 3. 验证

| 检查 | 结果 |
| :--- | :--- |
| `GIT_CONFIG_GLOBAL=/dev/null ./node_modules/.bin/vitest run src/components/data-table/data-table.features.test.ts src/components/data-table/data-table.pagination.test.ts src/components/button/button.test.ts` | **3 文件 / 106 例通过**（拆分前同逻辑为 106 例） |
| `./node_modules/.bin/playwright test test/e2e/button-states.e2e.ts test/e2e/data-table-pagination.e2e.ts --project=desktop --project=mobile` | **18 passed**（含新 E2E；按钮对比度/状态反馈全过） |
| `GIT_CONFIG_GLOBAL=/dev/null pnpm -s test:visual` | **73 passed**（7.1m；在最终按钮 CSS 上运行，无基线变更） |
| `GIT_CONFIG_GLOBAL=/dev/null pnpm -s verify:release` | **exit 0**：`verify:static`（lint/stylelint/lint-md/typecheck/typecheck:docs）、`test:coverage`（273 文件 / 4642 例）、`check:coverage`（90.88 / 83.28 / 93.33 / 90.24）、`verify:build`（build / check-build / resolver / nuxt / qrcode-treeshake / docs:build / i18n-routing）、`governance:check` 全通过 |
| `./node_modules/.bin/eslint` 变更源码/测试 | exit 0（0 error / 0 warning；含拆分后消除 `max-lines-per-function` 告警） |
| `node scripts/governance/check-e2e-ci-coverage.mjs` | OK：106 个 spec（PR 57 / gallery 4 / 周回归 45） |
| `lint-md` / `git diff --check` / `check-staging-hygiene` | 通过 |

## 4. 未覆盖与边界

- 未修改下游仓库；`caomei-auth` 可在升级/整合后移除 `rowsIntent` 绕过并复验；`dependfix` 的 reduced-motion 反馈以静态形态改善，真机/跨内核未重跑。
- 未单独新增 axe 扫描（本次变更仅事件逻辑与减动效伪元素样式；按钮对比度/状态反馈 E2E 与全量单测包含既有 a11y 覆盖）。
- 可选残余建议（RG-S01，未阻塞）：Button 源断言可进一步限定在媒体查询块内并保留 reduced-motion 截图证据；当前以真实浏览器计算样式 E2E 覆盖相同行为，后续视觉审计可补充截图。
- 未纳入 M4-2 面板 `visualViewport` 重定位、N10/N11 API 与发布；无新增运行时依赖。

## 5. 提交与载体

- `9747cf5b fix(data-table): 修复 setPageSize 重复触发 page 事件`
- `beb4415e fix(button): 补足 reduced-motion 下的加载指示`
- `61e7e4e1 test(data-table): 拆分分页回写用例`
- 同步 `docs/plan/todo.md`、`docs/design/governance/index.md`

## 6. Review Gate

- 独立 reviewer（当前会话内 `subagent`，`standard`）：M1 代码 **R1 Pass**（2 warning：RG-W01 `pendingRowsEcho` 未回写残留、RG-W02 E2E 缺 `console.error` 收集；2 suggest：Button 普通模式断言/截图、fixture 复用 `DataTablePageEvent`）→ 修复后 **R2 Pass**（0 blocker / 0 warning / 1 非阻塞 suggest）→ 测试拆分 **R3 Pass**（0 新增 blocker / 0 新增 warning / 0 新增 suggest；承接 Round 2 RG-S01 残余 1 条非阻塞建议：Button 源断言限定媒体块与截图证据）；工件 `artifacts/review-gate/2026-12-21-phase67-m1-code-review.md`。
