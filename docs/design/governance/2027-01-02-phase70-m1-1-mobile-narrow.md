# Phase 70 M1-1（B1）：高使用面移动端窄屏边界修复

- **时间**：2027-01-02
- **条目**：Phase 70 M1-1（B1 移动端窄屏边界修复：`SelectButton` 长选项 / `Slider` 极窄容器，复核高使用面组件）
- **依据**：[Phase 70 登记批次](./2027-01-02-phase70-registration.md) §2；[2027-01-01 下一阶段规划草案](../../plan/drafts/2027-01-01-next-stage-planning.md) B1；[响应式设计 §3 / §4](../../design/responsive.md)；[移动端就绪矩阵](../../guide/mobile-readiness.md)
- **边界**：仅改两个组件的窄屏样式、对应夹具 / E2E / 契约测试与中英文档；不改公共 API / props / events / slots / 默认 `minimal` 语义、不改依赖 / workflow、不改下游、不启动 B2 / B3 / B4 或任何未授权项；不 push、不发布。

## 1. 问题复现（真实浏览器，未修复前）

在真实 Chromium（`--no-sandbox --disable-dev-shm-usage --no-zygote`）夹具页，`320×700` 视口对新增探针用例测量：

| 对象 | 未修复前读数 | 预期 |
| :--- | :--- | :--- |
| `#wrap-select-button-long`（长选项 `SelectButton`） | 段内长标签 `white-space: nowrap`；单个选项盒宽 **458px**，根盒宽 **460px**，所在 section 可用宽 **272px**，section `scrollWidth` **460 > 272**（页面级横向溢出源） | 根 / 段不超过容器宽，超长标签在段内折行，不裁切、不撑出 |
| `#wrap-slider-narrow`（`100px` 容器内的 `Slider`） | 根盒宽 **120px**（`min-width: 120px`），容器 `100px`，`scrollWidth` **120 > 100** | 根宽随容器收敛到 ≤ 100px，容器无横向溢出 |

> 既有 `#wrap-select-button` 常规选项在 320 下通过换行不溢出；问题只在「超长选项」与「容器窄于 120px」两个已登记边界（`docs/components/select-button.md`、`docs/components/slider.md`、`docs/guide/mobile-readiness.md` 的已知边界）。

## 2. 修复

- **`src/components/select-button/select-button.vue`**：仅在既有的 `@media (width <= 768px)` 块内补充：
  - 根 `.caomei-select-button`：`max-width: 100%`（约束根盒不超出容器；原 `flex-wrap: wrap` / `height: auto` 保留）；
  - 选项 `.caomei-select-button__item`：`min-width: 0`、`max-width: 100%`、`white-space: normal`、`overflow-wrap: anywhere`，允许超长标签在段内折行，不再把根盒子撑宽；`min-height` 与 `flex: 1 1 auto` 保持原样以保证单行高度不变与行内均分。
  - 桌面（>768）保持既有 `flex: 1 1 0` + `white-space: nowrap` 单行等宽分段不变（不改公共 API、不新增 props / 变量）。
- **`src/components/slider/slider.vue`**：水平滑块默认最小宽由 `var(--caomei-slider-min-width, 120px)` 改为 `var(--caomei-slider-min-width, min(120px, 100%))`——容器宽于 120px 时仍为 120px，窄于 120px 时随容器收敛；显式覆盖 `--caomei-slider-min-width` 仍按覆盖值生效（垂直方向 `min-width: 0` 不变）。

## 3. 测试与真实浏览器验证

- **新增契约守卫**（进 `pnpm test` 常驻）：`test/contracts/mobile-narrow-boundary.test.ts`（3 例，通过）：校验 SelectButton `≤768` 档的根 / 选项声明面、桌面仍为单行等宽、Slider 默认最小宽为 `min(120px, 100%)` 且保留变量覆盖钩子；真实几何由响应式 E2E 守卫（happy-dom 无布局引擎）。
- **夹具与 E2E**：
  - `test/e2e/fixtures/app.vue`：新增 `#wrap-select-button-long`（含约 31 字中文长标签 + 常规选项）与 `#wrap-slider-narrow`（100px 容器内 Slider）两个 section，并加入 `CASE_SECTION_IDS` 的逐 section 无横向溢出受检面（`MIN_SECTIONS` 30 → 32）；
  - `test/e2e/responsive.e2e.ts`：`WRAP_CASES` 增加「SelectButton 长选项」纵向不裁切 / 成员落在容器内断言；新增「极窄容器：Slider 根宽不超过容器」用例（断言根宽 ≤ 容器宽、容器无横向溢出、页面无横向溢出）。
- **验证结果**：
  - 修复前定向复现：`pnpm exec playwright test test/e2e/responsive.e2e.ts --project=mobile-320 --grep "SelectButton|Slider"` 中 Slider 用例失败（Expected ≤ 101，Received 120），验证判别力；
  - 修复后定向：同命令 **3 passed**（mobile-320）；`pnpm exec playwright test test/e2e/responsive.e2e.ts --project=mobile-320` **23 passed / 2 skipped**；
  - 全量响应式：`pnpm exec playwright test test/e2e/responsive.e2e.ts` → **213 passed / 12 skipped**（9 个 project：mobile / tablet / desktop + 6 定向档）；
  - 组件单测：`pnpm exec vitest run src/components/select-button/select-button.test.ts src/components/slider/slider.test.ts` → **43 passed**；全量 `pnpm test` → **276 文件 / 4658 用例通过**；
  - 质量门：`pnpm verify:static` exit 0；`pnpm build` exit 0；`pnpm capture:styles` **420 项 0 差异**；`pnpm test:visual` **73 passed**（未改任何视觉基线）；
  - 更高使用面组件（`Select` / `DatePicker` / `Drawer` / `DataTable`）未改代码，由常驻 `responsive.e2e.ts` 全量 9 project 回归覆盖（同批 213 passed）。

## 4. 文档同步

- `docs/design/responsive.md`：矩阵 #8（SelectButton 超长标签段内折行 / 根段 `max-width: 100%` / 换行细节更新）与 #14（Slider 默认 `min-width: min(120px, 100%)` 极窄容器随容器收敛）。
- `docs/guide/mobile-readiness.md` 与 `docs/i18n/en-US/guide/mobile-readiness.md`：`select-button` / `slider` 行更新已知边界为已收敛行为。
- `docs/components/select-button.md` 与 `docs/i18n/en-US/components/select-button.md`：移动端适配由「已知边界：35 字溢出」改为「≤768 档段内折行不溢出；桌面仍由使用方约束」。
- `docs/components/slider.md` 与 `docs/i18n/en-US/components/slider.md`：移动端适配与 `--caomei-slider-min-width` 默认值更新为 `min(120px, 100%)`。

## 5. 未覆盖边界与残余

- 桌面（>768）超长标签仍为单行等宽分段，极端长文案仍建议使用方约束宽度或 `#option` 自定义（与既有桌面设计一致，不在本次窄屏范围）。
- `Slider` 极窄容器验证了根宽与容器收敛，未测触摸拖拽手感 / 真机（真机属 B3 / Backlog 条件项，未启动）。
- 其他高使用面组件 `Select` / `DatePicker` / `Drawer` / `DataTable` 的已有窄屏行为仅回归、未改；面板软键盘 `visualViewport` 重定位（B2）仍等待页面 / 软键证据，未实现。
- 未启动零下游使用组件（`ContextMenu` / `Menubar` / `Picker` / `Calendar` 等）的纯对齐修复；未修改 `AGENTS.md`、公共 API、依赖、Backlog 裁决；未 push / 发布。

## 6. Review Gate

见独立 Review Gate 工件 `artifacts/review-gate/2027-01-02-phase70-m1-1-mobile-code-review.md`（代码 / 测试，R1/R2 Pass 0/0/0）与 `artifacts/review-gate/2027-01-02-phase70-m1-1-mobile-docs-review.md`（文档 / 治理，结论以工件为准）；独立 reviewer 未修改被审文件 / 未 commit / push。

## 7. 提交与载体

- 本条目分两个本地中文 Conventional Commit 提交（未 push）：代码 / 测试 `fix(ui): 修复移动端窄屏边界（SelectButton 长标签 / Slider 极窄容器）`；文档 / 治理 `docs(ui): 同步移动端窄屏边界文档与 Phase 70 M1-1 记录`；同步 `docs/design/governance/index.md`、`docs/plan/todo.md`（M1-1 已交付、M1 1 / 1 已闭环）。
