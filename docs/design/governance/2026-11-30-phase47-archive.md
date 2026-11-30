# Phase 47 归档批次：门禁收口、可选 peer 内核注入与两个新功能

> 时间：2026-11-30
> 触发：用户 2026-11-30 指令「开始归档」；Phase 47 全部 13 条原子条目已交付并通过 CI。
> 性质：**归档批次记录**。阶段范围与验收口径的唯一载体仍是 [Phase 47 登记批次](./2026-11-29-phase47-registration.md)；本记录承载归档动作、交付对账、载体同步、发布口径与归档审计。

## 1. 归档范围与动作

- **范围**：登记时点 **6 条主线 / 13 条原子条目**（构成对账 2 + 2 + 3 + 2 + 2 + 2 = 13），**13 条全部交付**，无移出条目。
- **入窗**：Phase 47 完整归档块写入 [`todo-archive.md`](../../plan/todo-archive.md)（含 6 项必填：阶段名称与时间 / 交付内容与提交记录 / 质量门 / Review Gate / 未覆盖边界 / 遗留与后续候选）。
- **迁出**：入窗后主窗口按「最近 5 个阶段」压缩为 **Phase 43 ~ Phase 47**，最早的 **Phase 42** 迁入 [`archive/todo-archive-phases-42.md`](../../plan/archive/todo-archive-phases-42.md)（机械迁移：`../` → `../../`、同目录 `./` → `../`，正文不改写）。
- **归档索引**：`todo-archive.md` 的归档索引扩到 Phase 0 ~ Phase 42 并补 Phase 42 行；`archive/index.md` 补 `todo-archive-phases-42.md` 文件行与 2026-11-30 迁出时点。

## 2. 交付对账

- 提交区间：`4d7242c0..a3cb40e2`，共 **16 个提交**（13 条条目 + 3 条收口修补）。
- 已推送 `origin/master`（`a3cb40e2`）；Test run `46333547476` 全绿。

| 条目 | 交付 | 提交 / 记录 |
| :--- | :--- | :--- |
| M1-1 | E2E 四族划分与 PR 门禁预算 | `f759138c`；[M1-1 记录](./2026-11-30-phase47-m1-1-e2e-family-classification.md) |
| M1-2 | 交互族三 job 接线、负向对照、周回归语义 | `049c1031`；[M1-2 记录](./2026-11-30-phase47-m1-2-interactive-e2e-pr-gate.md) |
| M2-1 | 5 组件触屏语义用例（mobile / tablet） | `ced94c8e` |
| M2-2 | 跨档矩阵 1428 例 / 47.6 min 与分流方案 | `c33e6dfa`；[M2-2 记录](./2026-11-30-phase47-m2-2-e2e-duration-review.md) |
| M3-1 | kernel 注入契约 + 五路径构建 + 浏览器取证 | `3499a716`；[M3-1 记录](./2026-11-30-phase47-m3-1-optional-kernel-contract.md) |
| M3-2 | chart 族改造与中英文档 | `3499a716` / `d28d593e`；[M3-2 记录](./2026-11-30-phase47-m3-2-chart-kernel.md) |
| M3-3 | editor 族改造与中英文档 | `3499a716` / `27e054ac`；[M3-3 记录](./2026-11-30-phase47-m3-3-editor-kernel.md) |
| M4-1 | `minimumReleaseAge` 覆盖复核 | `a12fc6f3`；[M4-1 记录](./2026-11-30-phase47-m4-1-downstream-time-window.md) |
| M4-2 | 三仓复验读数与 1.4.0 回收清单 | `ccf2b530`；[M4-2 记录](./2026-11-30-phase47-m4-2-downstream-reverification.md) |
| M5-1 | `Collapsible` 实现 + 11 单测 | `22f6365c` |
| M5-2 | `Collapsible` 中英文档 / 示例 / 5 E2E / 登记面 | `82319704`；[M5-2 记录](./2026-11-30-phase47-m5-2-collapsible-docs-e2e.md) |
| M6-1 | `DatePicker` 月 / 年区间 + 67 单测 | `19f10d08` |
| M6-2 | 月 / 年区间中英文档 / 示例 / 3 E2E | `d8870ea4`；[M6-2 记录](./2026-11-30-phase47-m6-2-datepicker-granular-range-docs-e2e.md) |

- 收口修补：`afb92435`（动效 / 触发器守卫登记）、`ab898e8e`（月年区间测试拆分）、`a3cb40e2`（读数归因）。

## 3. 质量门与 CI

- `pnpm verify` **exit 0**：lint / stylelint / lint-md / typecheck / typecheck:docs / 全量单测 / build / check:build（24 exports）/ check:resolver / check:nuxt / check:qrcode-treeshake / docs:build / docs:check:i18n-routing / governance:check。
- 交互族 52 spec desktop：**237 passed / 5 skipped**（命令 `pnpm exec playwright test <52 spec> --project=desktop`）。
- `Collapsible` 三档 E2E **15 / 15**；`DatePicker` 区间三档 **21 / 21**；`check:optional-peer` 五路径 success。
- CI run `46333547476`：Quality / Test & Build / Visual / Interactive E2E (overlay / form / data-display) 全 success；Deploy Pages / Security Alerts / TODO / CodeQL 同步 success。

## 4. Review Gate

- 逐条 RG 工件落于 `artifacts/review-gate/2026-11-30-phase47-*.md`（本地留存，不随仓入库），结论均为 `Pass`，0 blocker；archive 批次 RG 见 §8。
- 收口修补另见 `artifacts/review-gate/2026-11-30-phase47-closing-fixes.md`（`quick` `Pass`）。

## 5. 发布口径（2026-11-30 用户新裁定）

- **本阶段不发布**：Phase 47 登记即声明不发布；归档不触发发布。
- **每周一个版本**：距上次发布不足 **5 天**不得发布新版本；当前 `1.5.0` 于 **2026-11-29** 发布，最早可发布日为 **2026-12-04**。
- **发布决策窗口**：一般只在**周末**决策是否发包；非周末时间不得决策（安全更新除外）。
- **安全更新例外**：仅安全更新可在周期外发包；同样须在最终发包前取得授权。
- **最终授权**：任何发包（含已确定发布时间、含安全更新）在**执行前**都必须取得明确授权，不得以「时间已定」替代授权。
- **当前结论（2026-11-30，周一）**：不进入发布决策、不执行发布；下一可决策窗口为 2026-12-05 / 06，且仍须用户最终授权。

## 6. 未覆盖边界

- **全量 E2E 既有红点**：`hit-target`（RadioButton 视觉盒 68×20 超过 18px）与 `responsive` 极矮视口边界（面板高 = 内容高 269px）在干净 HEAD 复现，不属本阶段回归；周回归保持非阻断。
- **`capture:styles` 既有漂移**：`hit-form.radio | height` 基线 18px / 当前 20px；Phase 47 对 RadioGroup / 基线零改动（`git diff f21ea271..a3cb40e2 -- src/components/radio-group test/capture/baseline.json` 为空），按既有漂移登记，未自动重冻结。
- **画廊浏览器回归**：`test:e2e:gallery` 的 Popconfirm 根类名断言失败（未打开时面板在 portal 内，不在卡片 stage 内）；Collapsible 登记项通过，失败面不属本阶段新增。
- **真机验收**：iOS `dvh`、触摸滚动惯性、OTP 自动填充仍无真机执行。
- **下游复验**：`caomei-auth` 视觉回归因 `minimumReleaseAgeExclude` 未含 `1.5.0` 在 CI 内不可覆盖，按风险登记；`dependfix` 关键流 / 视觉均未覆盖。
- **内核注入边界**：webpack / esbuild-only 消费方未复验；图表非内置语言需消费方自行注册。

## 7. 遗留与后续候选

- **门禁红点清理**：`hit-target` RadioButton 命中区、`responsive` 极矮边界、`capture:styles` radio 高度漂移、画廊 Popconfirm 根类名断言——建议单独立项，不在归档批次自动升级。
- **可选 peer 后续**：chart / editor 的运行期说明符仅适合 Node / SSR；浏览器注入路径已交付，后续可评估 webpack 消费方兼容。
- **发布**：等待 2026-12-05 / 06 周末窗口并由用户明确授权；安全更新例外同样须授权。
- 其余候选见 [Backlog](../../plan/backlog.md)。

## 8. 归档批次 Review Gate

- **R1（`quick`，2026-11-30）**：见 `artifacts/review-gate/2026-11-30-phase47-archive.md`；归档动作与载体同步完成后复核。
