# Phase 47 M1-1：交互 E2E 族划分与 PR 门禁时长预算

> 时间：2026-11-30
> 触发：[Phase 47 登记批次](./2026-11-29-phase47-registration.md) §2 的 **M1-1**（门禁划面与时长预算）。
> 性质：**治理取证记录**。本记录是「E2E spec 族划分 / PR 门禁 job 矩阵 / 单次时长预算」的唯一载体；`M1-2` 的接线以本记录为准。

## 1. 受检面与族划分

- 受检面：`ls test/e2e/*.e2e.ts | wc -l` = **81** 个 spec（2026-11-30 复算）。
- 族口径（每 spec 只归一族，不重复计）：
  - **浮层**：经 portal / 模态 / 弹层承载的交互面；
  - **表单**：字段、按钮与表单控件的输入 / 校验 / 状态面；
  - **数据展示**：表格、树、图表、轮播与信息展示面；
  - **布局与视觉**：几何、响应式、动效、对比度、文档站与页面骨架面。
- 归属规则：以「该 spec 断言的主对象」判定，不以组件目录名判定。例如 `toast-tone-contrast` 断言提示条对比度，但主对象是浮层提示条，归**浮层**；`data-display-motion` 断言表格行底色过渡，主对象是数据展示，归**数据展示**。

| 族 | 数量 | spec |
| :--- | :---: | :--- |
| 浮层 | 22 | `cascader-panel`、`context-menu`、`date-picker-granular`、`date-picker-range`、`drawer-convergence`、`hover-card`、`menubar`、`navigation-menu`、`overflow-tooltip-layout`、`overlay-collaboration`、`overlay-first-click`、`overlay-interaction`、`overlay-motion`、`overlay-panel-isolation`、`overlay-stacking`、`popconfirm`、`select-long-list`、`select-open-inert`、`selector-motion`、`toast-tone-contrast`、`tour`、`tree-select` |
| 表单 | 13 | `button-states`、`button-wrap`、`color-picker-swatches`、`editable`、`field-overflow`、`form-motion`、`form`、`input-otp`、`picker`、`rating`、`tag-group`、`textarea-layout`、`time-picker` |
| 数据展示 | 17 | `carousel`、`chart-theme`、`chart`、`data-display-motion`、`data-table-cell-tooltip`、`data-table-column-sizing`、`data-table-header-height`、`data-table-keyboard-scroll`、`data-table-resize`、`data-table-scroll`、`data-table-select-all-scope`、`data-table-sort-width`、`descriptions`、`paginator-sizing`、`result`、`tree-virtualizer`、`tree` |
| 布局与视觉 | 29 | `accordion-trigger-toggle`、`alert-contrast`、`anchor`、`back-top`、`basic-layout-motion`、`component-alignment`、`component-geometry`、`container-motion`、`density`、`disabled-size`、`docs-theme-isolation`、`focus-and-motion`、`focus-visible-expansion`、`gallery`、`hit-target`、`menu-navigation`、`mobile-shell`、`motion-acceptance`、`nav-bar`、`navigation-motion`、`preset-contrast`、`responsive`、`rich-text-editor-overflow`、`safe-area-fixed`、`splitter`、`sticky`、`tabs-indicator`、`tabs-list-overflow`、`watermark` |

- 合计对账：**22 + 13 + 17 + 29 = 81**，与受检面一致。
- D4 裁定「PR 门禁只纳入交互族」= 浮层 + 表单 + 数据展示 = **52** 个 spec；布局与视觉（29）继续只随周回归与 `Visual` job 承载。

## 2. PR 门禁 job 矩阵

| job 名 | 族 | 档位 | 运行面 | 超时 |
| :--- | :--- | :--- | :--- | :---: |
| `Interactive E2E (overlay)` | 浮层 | `--project=desktop` | §1 浮层 22 spec | 25 min |
| `Interactive E2E (form)` | 表单 | `--project=desktop` | §1 表单 13 spec | 25 min |
| `Interactive E2E (data-display)` | 数据展示 | `--project=desktop` | §1 数据展示 17 spec | 25 min |

- **为什么只跑 `desktop`**：PR 门禁的目标是「交互回归被拦下」，三档矩阵的跨视口职责仍由周回归 `test:e2e` 承担（见 [测试规范 §6](../../standards/testing.md)）。全量三档 × 52 spec 无法在 PR 反馈时窗内完成。
- **为什么拆三个 job**：三族本地实测耗时差异大（浮层约 3.3 min，表单 / 数据展示约 1.7 min），拆开后任一族失败不阻塞另外两族的读数；同时避免单个 job 逼近超时上限。
- **为什么不用 GH Actions `matrix`**：`check:dependabot-policy` 要求 `mergify.yml` 的 `check-success` 与 `test.yml` 的**字面 job name** 双向对账，`matrix` 表达式无法被静态解析。改为三个显式 job，换取门禁与 Mergify 条件可机检。

## 3. 时长实测

环境：本机容器，Chromium（Playwright 1.65.0），`--project=desktop`，未设置 `CI`，使用配置默认并发（`workers` 未限定），`reporter=line`。每族命令为 `pnpm exec playwright test <该族 spec> --project=desktop`。

| 族 | 用例数 | 本地实测用时 | 结果 |
| :--- | :---: | :---: | :--- |
| 表单 | 66 | **101 s** | 66 passed（复算 `pnpm exec playwright test <表单 spec> --project=desktop`） |
| 数据展示 | 50 | **104 s** | 50 passed（复算 `pnpm exec playwright test <数据展示 spec> --project=desktop`） |
| 浮层 | 118 | **198 s** | 113 passed / 4 failed / 1 skipped（失败见 §4；复算 `pnpm exec playwright test <浮层 spec> --project=desktop`） |

- **预算是预算不是读数**：CI 以 `workers: 1`、`retries: 1` 运行，且包含浏览器安装。按本地并发读数放大并预留重试余量，单 job 预算取 **25 min**（三 job 并行，PR 关键路径约等于最慢 job）。
- **实测边界**：未在 CI runner 上读数；25 min 为依据本地读数与重试余量给出的**预算值**，不是 CI 实测值。首次接线运行后应回填实际用时（见 §5）。

## 4. 实测暴露的既有失败

浮层族首轮有 4 例失败。逐例隔离复跑结论：

| spec / 用例 | 隔离复跑 | 归属 |
| :--- | :--- | :--- |
| `date-picker-granular` × 2（320 视口页面级横向溢出） | 仍失败 | 页面级溢出由 `#mobile-shell-sticky` 夹具 `.shell-fixture` 固定 `width: 320px` + 左侧留白导致（320 视口下右缘 346）；与 DatePicker 面板无关 |
| `overlay-stacking` 内联 ColorPicker（内联面板几何前置不成立） | 仍失败 | 点击模态触发器会把页面滚回上方，`#inline-color-picker` 离开 1280×800 视口 |
| `hover-card` 聚焦展开 | 隔离通过 | 并行负载下的偶发，按 [测试规范 §6.1](../../standards/testing.md) 判为环境偶发 |

- 上述 3 个确定性失败在 `M1-2` 接线前修复（夹具宽度收敛 + 用例视口前置），否则 PR 门禁首跑即红；偶发例按测试规范记录，不因此放宽断言。
- **修复后复跑（2026-11-30，M1-2 同批）**：三族 52 spec desktop 全量 **233 passed / 1 skipped / 0 failed**（命令：`pnpm exec playwright test <52 spec> --project=desktop`）；接线与负向对照见 [M1-2 记录](./2026-11-30-phase47-m1-2-interactive-e2e-pr-gate.md) §2 / §3。

## 5. 回填义务

- 首次在 CI 运行三个 job 后，把 GitHub Actions 的 `Run Interactive E2E` 步骤实际用时回填到 §3（标注「CI 实测」），并复核是否仍低于 25 min 预算。
- 若任一族连续两周超过预算 80%，按「拆 spec 子集 / 提升 workers / 降为周回归」三选一给出分流方案，不在不取证的情况下直接调大超时。
