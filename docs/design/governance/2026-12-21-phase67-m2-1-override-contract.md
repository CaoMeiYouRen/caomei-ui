# Phase 67 M2-1：主题与样式覆盖契约文档（N8）

- **时间**：2026-12-21
- **条目**：Phase 67 M2-1（N8 主题/样式覆盖契约文档）
- **输入**：[Phase 67 登记批次](./2026-12-21-phase67-registration.md) §2；[2026-12-21 下一阶段规划草案](../../plan/drafts/2026-12-21-next-stage-planning.md) M2；[2026-12-20 下游反馈汇总](../../plan/drafts/2026-12-20-downstream-feedback-consolidated.md) N8
- **边界**：仅文档与真实浏览器验证；不改运行时源码、不切 `@layer`、不新增 API、不改下游仓库；本阶段不发布（D5）

## 1. 范围与验收

- **交付**：`docs/guide/overriding-styles.md` 与 `docs/i18n/en-US/guide/overriding-styles.md` 新增集中 recipe：根作用域与暗色双份（`html:root`）、未分层与 `@layer`、覆盖层级（token > 根类 > `:deep`）、Select / DataTable / Dialog / Button / Tag / Message 六个组件示例、`!important` 使用与登记；原有特异性基线、scoped 示例、内部类边界与反例清单保留。
- **非目标**：不改 CSS 分层策略（`@layer` 仍不落地）、不改任何组件源码 / 公共 API、不承诺 BEM 类名冻结、不替下游改 workaround、不新增或更新视觉基线。
- **验收口径**：中英结构 parity、`lint-md` / `docs:check` / `docs:build` 通过；示例与关键声明经真实 Chromium 计算样式验证；不引入无登记 `!important`。

## 2. 文档依据（声明层核实）

| 事实 | 依据 |
| :--- | :--- |
| 基础主题块 `:root, [data-preset='minimal']` (0,1,0)；暗色块 `:is(.dark, [data-theme='dark'])` (0,1,0)；系统暗色块 `[data-scheme='auto']:not(.light, [data-theme='light'])` (0,2,0)；预设 + auto 块 `[data-preset='…'][data-scheme='auto']:not(.light, [data-theme='light'])` (0,3,0) | `src/styles/theme.css` 文件头、基础块、暗色块与 `@media (prefers-color-scheme: dark)` 块；`src/styles/presets/*.css` |
| 预设亮 / 暗块为 `[data-preset='…']` (0,1,0) 与 `:is([data-preset='…'].dark, [data-preset='…'][data-theme='dark'])` (0,2,0)；预设与暗色须挂同一元素 | `src/styles/presets/*.css` 文件头与暗色块、`docs/design/theming.md` |
| `--caomei-color-primary-solid` 暗色块不重声明（跨主题稳定）；`--caomei-color-primary-text` 暗色块重声明为 `var(--caomei-color-primary)`；品牌色覆盖须连同配对 token | `src/styles/theme.css` 基础块与暗色块、`docs/design/theming.md` §2.2 / §4 |
| 库样式未分层；`@layer` 评估结论为不落地；分层普通声明输给未分层普通声明（与特异性无关） | `src/styles/theme.css` / 组件 `<style>` 未使用 `@layer`；[CSS `@layer` 策略评估](./2026-11-24-phase43-m2-3-layer-strategy.md) §5 |
| `Select` 的 `class` / `style` 落在 `.caomei-select__field`，`--caomei-select-max-width` 在字段外层求值；下拉面板经 Portal 挂到 `body` | `src/components/select/select.vue` `.caomei-select__field` 注释与 `SelectPortal`；`docs/components/select.md` 样式定制 |
| `DataTable` 根可接自定义类、`tableStyle` 绑定内层 `<table>`；表格 token 消费于表头 / 行 / 分页容器 | `src/components/data-table/data-table.vue` 根模板与 `tableStyle`；`docs/components/data-table.md` 样式定制 |
| `Dialog` 内容经 `DialogPortal` 传送，组件 `class` 经 `$attrs` 落在 `.caomei-dialog__content`；`--caomei-dialog-*` 在面板消费 | `src/components/dialog/dialog.vue` `DialogContent v-bind="$attrs"` 与样式块 |
| `Button` / `Tag` / `Message` 为单根组件（`Button` 启用 `tooltip` 时为多根），钩子在组件元素消费 | 各组件 `*.vue` 模板与样式块；`overriding-styles` 既有 scoped 示例 |
| `Toast` 视口在 `ToastProvider` 宿主位置渲染（非 Teleport 到 `body`），提示项 `ToastRoot` 经 Teleport 注入视口；局部祖先 token 可沿 DOM 继承 | `src/components/toast/toast.vue` 模板与注释 |
| 覆盖优先级与 `!important` 纪律 | `docs/guide/overriding-styles.md` 原「覆盖顺序 / 特异性基线 / 反例清单」与 [CSS `@layer` 策略评估](./2026-11-24-phase43-m2-3-layer-strategy.md) §5 |

## 3. 变更文件

- `docs/guide/overriding-styles.md`
- `docs/i18n/en-US/guide/overriding-styles.md`
- 本治理记录、`docs/design/governance/index.md`、`docs/plan/todo.md`（规划回填）
- 不改 `src/**`、`.github/**`、依赖与发布配置。

## 4. 真实浏览器计算样式验证

**环境与方法**：`pnpm docs:build` 后以 `vitepress preview` 提供文档站，headless Chromium（Playwright，1280×900）打开真实组件文档页；在页面注入文中对应 CSS 配方并读取 `getComputedStyle`（测试时关闭过渡以避免动画中间值）。覆盖亮 / 暗模式，验证结果如下：

| 验证项 | 实测计算样式（亮 / 暗） | 结论 |
| :--- | :--- | :--- |
| 根作用域与暗色双份 | `html:root` 主色 `#1da1f2`、`-solid` `#1da1f2`、`-text` `#1d4ed8`、`-foreground` `#fff`；`html:root.dark` 主色 `#60a5fa`、`-text` `#60a5fa`、`-foreground` `#0b0b0d`；主按钮背景 `rgb(29, 161, 242)` / `rgb(96, 165, 250)` | 亮暗双份与配对 token 生效 |
| 预设 + 暗色更高特异性 | `html:root[data-preset='caomei']` 主色 `#e63946`；暗色副本 `#ff6b6b` | 压过预设亮 / 暗块 |
| `data-scheme="auto"` 系统暗色副本 | `prefers-color-scheme: light` 主色 `#1da1f2`；`dark` 下 `html:root[data-scheme='auto']` 主色 `#f472b6`；预设 + auto 下 `html:root[data-preset='caomei'][data-scheme='auto']` 主色 `#f472b6` | 媒体查询副本与预设 auto 组合生效 |
| `@layer` 负向对照 | 分层规则 `.app .page-actions .caomei-button { border-radius: 0 }`（(0,3,0) > 库根 (0,2,0)）计算仍为 `8px`（未生效）；未分层同选择器计算 `0px` | 与「保持未分层」一致，排除特异性混淆 |
| `Button` 示例 `.brand-action` | 背景 `rgb(29, 161, 242)`、文字 `rgb(255, 255, 255)`、圆角 `999px`、高 `40px`；暗色保持同值 | 钩子生效 |
| `Select` 示例 `.status-select` | 字段 `max-width: 100%`、触发器背景 / 边框亮 `rgb(248, 250, 252)` / `rgb(203, 213, 225)`、暗 `rgb(15, 23, 42)` / `rgb(51, 65, 85)`、圆角 `999px`；选中项文字亮 `rgb(29, 78, 216)` / 暗 `rgb(147, 197, 253)` | 字段与 Portal 选项色生效 |
| `DataTable` 示例 `.orders-table` | 表头背景亮 `rgb(238, 242, 255)` / 暗 `rgb(30, 27, 75)`、表头内边距上 `12px`、分页 `justify-content: center` | token 生效 |
| `Dialog` 示例 `.danger-dialog` | 面板宽 `560px`、圆角 `20px`、阴影 `rgba(15, 23, 42, 0.24) 0px 24px 64px 0px`；`class` 落在 `.caomei-dialog__content` | 传送面钩子生效 |
| `Tag` 示例 `.status-tag` | 高 `28px`、左内边距 `12px`、标签文本 `max-width: 192px` | 钩子生效 |
| `Message` 示例 `.save-notice`（`tone="success"`） | 圆角 `12px`、左内边距 `20px`、背景 `color(srgb 0.0823529 0.501961 0.239216 / 0.08)` | 圆角 / 内边距 / soft 比例生效 |

**V 阶段说明**：本条目只改指南文档，无生产组件界面改动，不触发 `ui-validator` 截图审计；上述真实 Chromium 计算样式验证覆盖教程示例在亮 / 暗下的实际渲染结果。

## 5. 验证命令

- `pnpm lint:md:check`：exit 0
- `pnpm docs:check`：exit 0（含 i18n parity / 链接 / 锚点 / 示例引用）
- `pnpm docs:build`：exit 0
- 结构对账：中文 / 英文页 H2 与 H3 数量一致，均为 11 / 6
- 新治理记录在评审时为未跟踪文件，不在 `docs:check:integrity`（按 `git ls-files` 枚举）扫描面；已由 `lint-md` glob / `docs:check:links` / `docs:build` 兜底，F 阶段 `git add` 后补跑 `pnpm docs:check:integrity`

## 6. Review Gate

- 独立 reviewer（当前会话内 `subagent`，`standard`，时间盒 ≤10 分钟）：
  - R1 **Reject**：1 blocker（RG-B1 Toast 被误列为挂到 `body` 的传送面）；5 warning（RG-W1 @layer 对照特异性混淆、RG-W2 auto / 预设 auto 特异性结论过宽、RG-W3 缺 `-solid` / `-text` 配对 token、RG-W4 误引 AI 协作规范 §9、RG-W5 未跟踪新记录 integrity 边界）；3 suggest（RG-S1 ~ RG-S3）。实测用时 ≤6 分 17 秒（起 18:17:44，返回后首个宿主时间戳 18:24:01）。
  - R2 **Pass**：0 blocker / 0 warning / 0 新增 suggest；RG-B1、RG-W1 ~ RG-W5、RG-S1 ~ RG-S3 全部关闭（复审范围仅修复点 delta）。实测用时 ≤1 分 48 秒（起 18:27:01，返回后首个宿主时间戳 18:28:49）。
- 工件：`artifacts/review-gate/2026-12-21-phase67-m2-1-docs-review.md`（本地留存）。
