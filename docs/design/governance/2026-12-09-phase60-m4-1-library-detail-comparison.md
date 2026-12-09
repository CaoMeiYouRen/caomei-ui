# Phase 60 M4-1 主流组件库细节处理对比矩阵（2026-12-09）

- 范围：Element Plus / Ant Design Vue / PrimeVue / Naive UI / shadcn-vue 五库在**细节处理**维度的做法，与本仓 caomei-ui 对照；只出矩阵与取证，不改组件、不实现对照项。
- 依据：[Phase 60 登记批次](./2026-12-09-phase60-registration.md) §2 M4-1（钉版本 + 取证来源；表格可用于选型对比）。
- 非目标：不评价功能覆盖面、不评性能、不做视觉复刻、不据此启动实现（差异分流见 M4-2）。

## 1. 版本与取证方式

| 库 | 钉定版本 | 版本来源 | 文档取证 |
| :--- | :--- | :--- | :--- |
| caomei-ui（本仓） | `1.6.0`（master `1766499c`） | `package.json` | 源码与 `docs/design/*`（本仓单一事实源） |
| Element Plus | `2.14.9` | `npm view element-plus version` | 官方文档索引（`element-plus` 2.14.7，仓库未索引 2.14.9，取同线最近版本） |
| Ant Design Vue | `4.2.6` | `npm view ant-design-vue version` | 官方站点文档（`vuecomponent/ant-design-vue` 4.2.6） |
| PrimeVue | `5.0.6` | `npm view primevue version` | 官方文档（`primefaces/primevue`，当前文档线） |
| Naive UI | `2.45.3` | `npm view naive-ui version` | 官方文档与 CHANGELOG（`tusen-ai/naive-ui` v2.45.3） |
| shadcn-vue | `2.9.0` | `npm view shadcn-vue version` | 官方文档（`unovue/shadcn-vue` v2.9.0） |

取证命令（2026-12-09，本机执行）：

```bash
for p in element-plus ant-design-vue primevue naive-ui shadcn-vue; do npm view "$p" version; done
```

文档取证走官方文档索引（Context7 `query-docs`），关键词按维度取：dark mode / theme tokens / size / density / focus ring / accessibility / keyboard / form validation / empty state / reduced motion / disabled / loading。

## 2. 细节处理矩阵

> **取证状态图例**：单元格给出结论 = **已取证**（来源见 §4「已取证条目与来源」）；`—` = **未逐条取证**（本批文档索引未命中该库该维度，不作为对比依据）。本仓列结论一律来自源码。

| 维度 | caomei-ui | Element Plus | Ant Design Vue | PrimeVue | Naive UI | shadcn-vue |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 焦点环 | 组件内 `outline: 2px solid var(--caomei-color-primary)`，`outline-offset` 逐组件取值；无统一焦点环 token | — | — | semantic token `focusRing`（width / style / color / offset），经 preset 覆盖 | — | `--ring` CSS 变量 + `focus-visible:ring-*` 工具类 |
| 禁用态 | 统一 `opacity: var(--caomei-disabled-opacity)`（0.6），整元素透明度 | — | — | — | — | `disabled:opacity-50` + `data-disabled`/`aria-disabled` 双通道 |
| 加载态 | `aria-busy` 见于 Button / DataTable / DataView / List / SearchBar / Statistic（源码判读集合，非穷尽）；Chart / Image 用占位层 | — | Button 级 `loading`（`type → shape → size → loading → disabled` 推荐顺序） | — | — | — |
| 空态 | `Empty` 组件 + 17 语 locale 文案；表格空行 | — | `Empty` 组件，`description` / `image` 可插槽化 | — | — | — |
| 表单校验 | `FormItem` 接收函数式 `validate`（同步 / 异步），`Form.validate` 汇总 | `rules` + `trigger` + `validate(trigger, callback)` | — | — | — | `data-invalid` + `aria-invalid` 双通道，错误文本紧跟控件 |
| 键盘与 a11y | axe-core 常驻（排除例外清单）+ 焦点可见 / 命中区 / 引用型 ARIA 守卫 + 浮层 E2E | — | — | — | — | — |
| 密度 / 尺寸 | 尺寸档 `sm` / `md` / `lg` + `data-density="touch"` 轴（44 / 52px、字号 +2px） | — | `compactAlgorithm`（可与其它算法组合） | 根 `font-size` 缩放（rem 体系） | — | — |
| 暗色 token | 语义 token + 预设（caomei / momei / minimal），`.dark` / `data-theme` 切换 | `html.dark` + `theme-chalk/dark/css-vars.css`，可 SCSS `@forward` 覆盖 | `darkAlgorithm` 由 seed 展开 map token | — | `NConfigProvider` 的 `theme` + `themeOverrides`（明暗各一套） | `:root` / `.dark` 两套 CSS 变量（HSL） |
| 动效 | `data-motion` 双档 + `prefers-reduced-motion` 兜底 + `check:motion-contract` 零裸时长 | — | — | `prefers-reduced-motion` 时入场动画时长置 0 | — | `prefers-reduced-motion` 自动禁用（shimmer 等） |
| 边界文案 | 17 语 locale（内建 + 按需子路径）+ Paginator 区间文案 + 台账守卫 | — | — | — | — | — |

## 3. 关键差异摘要（仅基于已取证格）

- **焦点环 token 化**：PrimeVue（`focusRing` semantic token）与 shadcn-vue（`--ring`）把焦点环升为可配置语义；本仓逐组件 `outline`，覆盖点多但缺统一入口。Element Plus / Ant Design Vue / Naive UI 的焦点环实现**未逐条取证**，不参与结论。
- **禁用态表达**：已取证的库中只有 shadcn-vue 用工具类 + `data-disabled`/`aria-disabled` 双通道；其余四库禁用策略**未逐条取证**。本仓用整元素 `opacity`。
- **密度**：Ant Design Vue 用算法级 `compactAlgorithm`，PrimeVue 用根 `font-size` 缩放；其余三库**未逐条取证**。本仓是「尺寸档 + 触摸密度轴」两轴正交。
- **表单校验**：Element Plus 走 `rules` + `trigger`（`validate(trigger, callback)`），shadcn-vue 走 `data-invalid`/`aria-invalid` 双通道 + 错误紧跟控件；Ant Design Vue / PrimeVue / Naive UI **未逐条取证**。本仓是函数式 `validate`。
- **暗色**：Element Plus / Naive UI / shadcn-vue 走两套变量，Ant Design Vue 走算法派生；PrimeVue **未逐条取证**。本仓与变量层同型，并多一层预设（caomei / momei / minimal）。
- **空态 / 边界文案**：只取证到 Ant Design Vue 的 `Empty`（`description` / `image` 插槽）；其余四库同维度**未逐条取证**。本仓侧有内建 `Empty` + 17 语 locale + Paginator 区间文案。
- **加载 / 键盘 / 动效**：加载只取证到 Ant Design Vue 的 Button 级 `loading`，Element Plus / PrimeVue / Naive UI / shadcn-vue **未逐条取证**；动效只取证到 PrimeVue 与 shadcn-vue 的 `prefers-reduced-motion` 取向，Element Plus / Ant Design Vue / Naive UI **未逐条取证**；键盘与 a11y 五库**均未逐条取证**（Naive UI 仅有 CHANGELOG 焦点修正记录）。本仓侧结论只陈述自身实现，不与未取证面对比。

## 4. 未取证边界与取证明细

- **未逐条取证的单元格（逐库枚举，与 §2 的 `—` 一一对应）**：
  - Element Plus（8）：焦点环、禁用态、加载态、空态、键盘与 a11y、密度 / 尺寸、动效、边界文案。
  - Ant Design Vue（6）：焦点环、禁用态、表单校验、键盘与 a11y（仅有 `focus()` / `blur()` 方法，不构成 a11y 结论）、动效、边界文案。
  - PrimeVue（7）：禁用态、加载态、空态、表单校验、键盘与 a11y、暗色 token、边界文案。
  - Naive UI（9）：焦点环、禁用态、加载态、空态、表单校验、键盘与 a11y（CHANGELOG 有焦点行为修正，未逐条取证）、密度 / 尺寸、动效、边界文案。
  - shadcn-vue（5）：加载态、空态、键盘与 a11y、密度 / 尺寸、边界文案。
  - 合计 35 格未取证 / 50 格对库单元格；本仓列 10 格全部来自源码。
- **已取证条目与来源**（与 §2 的已填格一一对应）：
  - Element Plus：暗色 → `docs/en-US/guide/dark-mode.md`（`html.dark` + CSS vars / SCSS `@forward`）；表单 → `docs/en-US/component/form.md`（`validate(trigger, callback)`）。
  - Ant Design Vue：主题算法与密度 → `site/src/vueDocs/customize-theme.en-US.md`（`darkAlgorithm` / `compactAlgorithm` 可组合）；Button → `components/button/index.zh-CN.md`（`loading` 与推荐顺序）；Empty → `components/empty/index.en-US.md`。
  - PrimeVue：焦点环 → preset 的 `focusRing` semantic token（width / style / color / offset）；密度 → `styled.md`（根 `font-size` 缩放）；动效 → `animations.md`（`prefers-reduced-motion` 置 0）。
  - Naive UI：暗色 → `customize-theme/index.md`（`theme` + `themeOverrides` 明暗两套）。
  - shadcn-vue：焦点环 / 暗色 → 文档中的 `--ring` 及 `:root` / `.dark` HSL 变量（侧栏等子集示例见 `components/sidebar.md` 的 `--sidebar-ring`）；禁用与表单 → `skills/shadcn-vue/rules/forms.md`（`data-invalid` / `aria-invalid` 双通道）；动效 → `utilities/shimmer.md`（`prefers-reduced-motion` 自动禁用）。
- **版本边界**：Element Plus 索引为 2.14.7（2.14.9 未索引）；PrimeVue 索引为当前文档线（非 5.0.6 快照）。两者均在表中钉定实际安装版本，取证按最近可索引版本。shadcn-vue 的版本为 CLI / registry 版本，组件本体是复制进项目的源码，**没有运行时版本**；与其余四库的「安装版本」不同义。
- 本矩阵只覆盖**细节处理**，不覆盖组件数量、API 兼容、性能与包体；选型使用时应与各库的功能矩阵并读。选型摘要只引用上文已取证格。

## Review Gate

- R1（`quick`）：**Reject**。未取证清单与矩阵标记不对账，未取证结论进入选型摘要；caomei 加载态列与源码不符。
- R2（delta，`quick`）：**Reject**。未取证面仍未闭合（多格无来源也无标记）；要求补约束载体。
- R3（`standard`）：**Reject**。§3 表单校验漏 PrimeVue；M4-2 侧引用未取证格；矩阵本体已逐格对账。
- R4（§3.5 改进协议后定向复查，`quick`）：**Pass**。逐格标注、35 / 50 计数、逐库枚举与来源清单一致；`planning.md §9` 约束载体落地。
