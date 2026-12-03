# Phase 53 M3-1：动效 token / 状态过渡审计

> 时间：2026-12-03
> 性质：**只审计不改代码**。结论供 M3-2 首批修正取用；组件清单为 `src/components` 下全部 99 个组件目录。
> 口径：motion token 定义见 [主题与样式 §动效](../theming.md) 与 `src/styles/theme.css`；状态过渡取 `:hover` / `:focus-visible` / `:active` / `[data-state]`；`prefers-reduced-motion` 兜底取组件或共享层的媒体查询。

## 1. 方法与读数

- 扫描：逐组件合并全部 `*.vue` 源码文本，统计 `transition:` / `@keyframes` / `--caomei-motion-*` / `prefers-reduced-motion`；抽检 P1 候选的规则本体，排除共享 `field-shell` 过渡与仅颜色继承的误报。
- 汇总读数：**53 / 99** 个组件含 `transition`，**29 / 99** 个含 `@keyframes`；motion duration / ease token 已在 `theme.css` 定义两档（standard 150ms、expressive 220ms 基准），`prefers-reduced-motion: reduce` 下全部 duration 归零。
- 共享层：`src/styles/field-shell.css` 为字段族提供 `--caomei-field-transition`，因此 `input` / `textarea` / `select` 等未在本文件重复声明 `transition` 的组件不构成缺失。
- 判定优先级：
  - **P1**：存在 hover / focus / active 交互态，但既无自身过渡也不消费共享层过渡——状态跳变，首批修正。
  - **P2**：有过渡但时长 / 缓动未用 token（硬编码 ms）——一致性风险，按批次回收。
  - **P3**：有过渡但未声明 reduce 兜底；token 已在全局归零，属于「可接受但建议显式」。
- **边界**：本表为静态扫描 + 抽样核对，不替代真实浏览器采样；浮层入场 / 退场是否由 Reka 的 `data-state` 规则承载，需在对应 E2E 中复核（M3-2 已补 `SwipeAction` 回归）。

## 2. 重点结论

### 2.1 `SwipeAction` 受控动画

- 组件自身在非拖拽状态声明 `transform var(--caomei-motion-duration-fast) var(--caomei-motion-ease-out)`；`prefers-reduced-motion: reduce` 下显式 `transition: none`。
- 既有文档站采样：受控收起时 `transform` 从展开值向 `0` 插值，时长约 **120ms**（`--caomei-motion-duration-fast`）；系统「减弱动态效果」开启时不动画，属预期设计而非缺陷。
- 风险：该结论此前只存在于评估记录，缺少可重复断言。M3-2 在 `test/e2e/swipe-action.e2e.ts` 增加「常规动效下 transition 存在且中间帧插值；reduce 下关闭」的回归，避免后续把 `transition` 重构掉。

### 2.2 首批修正候选（P1）

| 组件 | 交互态 | 现状 | 处理 |
| :--- | :--- | :--- | :--- |
| `action-sheet` | 选项 / 取消按钮 hover、focus | 背景与颜色直接跳变 | M3-2 补 token 过渡 |
| `nav-bar` | 返回按钮 hover、focus | 背景直接跳变 | M3-2 补 token 过渡 |
| `back-top` | hover、focus | 文字颜色直接跳变 | M3-2 补 token 过渡 |
| `tag-group` | 删除按钮 hover、focus | 背景直接跳变 | M3-2 补 token 过渡 |
| `time-picker` | 滚轮入口 hover、focus | 颜色直接跳变 | M3-2 补 token 过渡 |
| `input` | 清除按钮 hover | 颜色直接跳变 | 次批（命中区与颜色同批评估） |

### 2.3 P2 / P3 清单

- P2（硬编码时长）：`auto-complete`、`button`、`image`、`progress-bar` 的源码中存在 `Xms` 字面量；抽检显示其中部分位于注释 / 演示说明，M3-2 只处理真实声明，注释不回改。
- P3（未声明 reduce 兜底）：`breadcrumb`、`carousel` 等 2 个组件有过渡但无媒体查询；由于 duration 已由全局 token 归零，暂不单独立项。

## 3. 逐组件登记

<!-- 表由脚本按 `*.vue` 合并文本生成；P1/P2/P3 为静态判定，抽检结论见 §2。 -->

| 组件 | transition | @keyframes | motion token | reduce 分支 | 判定 / 优先级 |
| :--- | :-: | :-: | :-: | :-: | :--- |
| `accordion` | 有 | 有 | 有 | 有 | — |
| `action-sheet` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `alert` | — | — | — | — | — |
| `anchor` | 有 | — | 有 | 有 | — |
| `auto-complete` | 有 | 有 | 有 | 有 | — |
| `avatar` | — | 有 | 有 | 有 | — |
| `back-top` | — | — | — | 有 | P1：交互态有 hover/focus 但无状态过渡 |
| `badge` | 有 | — | 有 | 有 | — |
| `breadcrumb` | 有 | — | 有 | — | P3：未声明 reduce 兜底（token 归零已覆盖） |
| `button` | 有 | 有 | 有 | 有 | — |
| `button-group` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `calendar` | 有 | — | 有 | 有 | — |
| `card` | 有 | — | 有 | 有 | — |
| `carousel` | 有 | — | 有 | — | P3：未声明 reduce 兜底（token 归零已覆盖） |
| `cascader` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `cell` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `chart` | — | 有 | 有 | 有 | — |
| `checkbox` | 有 | 有 | 有 | 有 | — |
| `checkbox-group` | — | — | — | — | — |
| `col` | — | — | — | — | — |
| `collapsible` | 有 | 有 | 有 | 有 | — |
| `color-picker` | 有 | — | 有 | 有 | — |
| `combobox` | 有 | — | 有 | 有 | — |
| `config-provider` | — | — | — | — | — |
| `confirm-dialog` | — | 有 | 有 | 有 | — |
| `context-menu` | — | 有 | 有 | 有 | — |
| `countdown` | — | — | — | — | — |
| `data-table` | 有 | 有 | 有 | 有 | — |
| `data-view` | — | 有 | 有 | 有 | — |
| `date-picker` | 有 | 有 | 有 | 有 | — |
| `descriptions` | — | — | — | — | — |
| `dialog` | — | 有 | 有 | 有 | P1：交互态有 hover/focus 但无状态过渡 |
| `divider` | — | — | — | — | — |
| `drag-sort` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `drawer` | — | 有 | 有 | 有 | P1：交互态有 hover/focus 但无状态过渡 |
| `dropdown-menu` | 有 | 有 | 有 | 有 | — |
| `editable` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `empty` | — | — | — | — | — |
| `file-upload` | 有 | — | 有 | 有 | — |
| `float-label` | 有 | — | 有 | 有 | — |
| `form` | 有 | 有 | 有 | 有 | — |
| `hover-card` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `image` | 有 | 有 | 有 | 有 | — |
| `infinite-scroll` | — | — | — | — | — |
| `input` | — | — | — | — | 共享 field-shell 过渡 |
| `input-group` | 有 | — | 有 | 有 | — |
| `input-number` | 有 | — | 有 | 有 | — |
| `input-otp` | 有 | — | 有 | 有 | — |
| `menu` | 有 | 有 | 有 | 有 | — |
| `menubar` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `message` | — | 有 | 有 | 有 | P1：交互态有 hover/focus 但无状态过渡 |
| `multi-select` | 有 | 有 | 有 | 有 | — |
| `nav-bar` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `navigation-menu` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `paginator` | 有 | — | 有 | 有 | — |
| `password` | 有 | — | 有 | 有 | — |
| `picker` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `pinch-zoom` | 有 | — | 有 | 有 | — |
| `popconfirm` | — | — | — | — | — |
| `popover` | 有 | 有 | 有 | 有 | — |
| `progress-bar` | 有 | 有 | 有 | 有 | — |
| `progress-spinner` | — | 有 | — | 有 | — |
| `pull-refresh` | 有 | — | 有 | 有 | — |
| `qrcode` | — | — | — | — | — |
| `radio-group` | 有 | — | 有 | 有 | — |
| `rating` | 有 | — | 有 | 有 | — |
| `result` | — | — | — | — | — |
| `rich-text-editor` | — | 有 | 有 | 有 | — |
| `row` | — | — | — | — | — |
| `select` | 有 | 有 | 有 | 有 | — |
| `select-button` | 有 | — | 有 | 有 | — |
| `skeleton` | — | 有 | — | 有 | — |
| `slider` | 有 | — | 有 | 有 | — |
| `split-button` | 有 | — | 有 | 有 | — |
| `splitter` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `statistic` | — | — | — | — | — |
| `stepper` | 有 | — | 有 | 有 | — |
| `sticky` | — | — | — | — | — |
| `swipe-action` | 有 | — | 有 | 有 | — |
| `switch` | 有 | — | 有 | 有 | — |
| `tabbar` | 有 | — | 有 | 有 | — |
| `tabs` | 有 | 有 | 有 | 有 | — |
| `tag` | 有 | — | 有 | 有 | — |
| `tag-group` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `tags-input` | 有 | — | 有 | 有 | — |
| `textarea` | — | — | — | — | 共享 field-shell 过渡 |
| `time-picker` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `timeline` | — | — | — | — | — |
| `toast` | 有 | 有 | 有 | 有 | — |
| `toggle-button` | 有 | — | 有 | 有 | — |
| `toolbar` | 有 | — | 有 | 有 | — |
| `tooltip` | — | 有 | 有 | 有 | P1：交互态有 hover/focus 但无状态过渡 |
| `tour` | — | — | — | 有 | P1：交互态有 hover/focus 但无状态过渡 |
| `transfer` | — | — | — | — | P1：交互态有 hover/focus 但无状态过渡 |
| `tree` | 有 | — | 有 | 有 | — |
| `tree-select` | 有 | — | 有 | 有 | — |
| `tree-virtualizer` | 有 | — | 有 | 有 | — |
| `watermark` | — | — | — | — | — |
