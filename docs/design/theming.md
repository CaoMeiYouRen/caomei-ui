# 主题与样式设计

本文档定义 caomei-ui 的设计 token、主题切换、暗色模式与响应式方案。

## 1. 核心原则

- **组件与样式解耦**：默认极简可用（预设 `minimal`，缺省），可 100% 覆盖。
- 使用 CSS variables 承载语义化 token，禁止在组件内部硬编码品牌色。
- **不引入 Tailwind / UnoCSS**。

## 2. Token 命名

统一前缀 `--caomei-*`，语义化命名。

```css
:root {
  --caomei-color-primary: #2563eb;
  --caomei-color-primary-foreground: #ffffff;
  --caomei-color-bg: #ffffff;
  --caomei-color-bg-elevated: #f7f7f8;
  --caomei-color-bg-hover: color-mix(in srgb, var(--caomei-color-text) 8%, var(--caomei-color-bg-elevated));
  --caomei-color-bg-selected: color-mix(in srgb, var(--caomei-color-primary) 10%, var(--caomei-color-bg-elevated));
  --caomei-color-text: #1a1a1a;
  --caomei-color-text-muted: #686f78;
  --caomei-color-border: #e5e7eb;
  --caomei-color-success: #15803d;
  --caomei-color-warning: #b45309;
  --caomei-color-danger: #dc2626;
  --caomei-color-primary-solid: #2563eb;
  --caomei-color-success-solid: #15803d;
  --caomei-color-warning-solid: #b45309;
  --caomei-color-danger-solid: #dc2626;
  --caomei-color-neutral-solid: #52525b;
  --caomei-color-on-solid: #fff;
  --caomei-color-primary-text: #1d4ed8;
  --caomei-color-success-text: #166534;
  --caomei-color-warning-text: #92400e;
  --caomei-color-danger-text: #b91c1c;
  --caomei-color-neutral-text: #4b5563;
  --caomei-color-control-border: #8a8b8d;

  --caomei-radius-sm: 4px;
  --caomei-radius-md: 8px;
  --caomei-radius-lg: 12px;

  --caomei-font-sans: system-ui, -apple-system, sans-serif;

  --caomei-space-1: 4px;
  --caomei-space-2: 8px;
  --caomei-space-3: 12px;
  --caomei-space-4: 16px;

  --caomei-control-height-sm: 28px;
  --caomei-control-height-md: 36px;
  --caomei-control-height-lg: 44px;
  --caomei-hit-target-min: 24px;
  --caomei-font-size-sm: 12px;
  --caomei-font-size-md: 14px;
  --caomei-font-size-lg: 16px;

  --caomei-input-number-max-width: 12rem;
  --caomei-select-max-width: 20rem;
}

/* 触摸密度轴：与预设 / 明暗正交，只覆盖尺寸类 token；未设置时逐值等同默认 */
[data-density='touch'] {
  --caomei-control-height-sm: 36px;
  --caomei-control-height-md: 44px;
  --caomei-control-height-lg: 52px;
  --caomei-font-size-sm: 14px;
  --caomei-font-size-md: 16px;
  --caomei-font-size-lg: 18px;
  --caomei-input-number-max-width: none;
  --caomei-select-max-width: none;
}

:is(.dark, [data-theme='dark']) {
  --caomei-color-primary: #60a5fa;
  --caomei-color-primary-foreground: #0b0b0d;
  --caomei-color-bg: #0b0b0d;
  --caomei-color-bg-elevated: #17171a;
  --caomei-color-bg-hover: color-mix(in srgb, var(--caomei-color-text) 8%, var(--caomei-color-bg-elevated));
  --caomei-color-bg-selected: color-mix(in srgb, var(--caomei-color-primary) 10%, var(--caomei-color-bg-elevated));
  --caomei-color-text: #f5f5f5;
  --caomei-color-text-muted: #a1a1aa;
  --caomei-color-border: #2a2a2e;
  --caomei-color-danger: #f87171;
  --caomei-color-success: #4ade80;
  --caomei-color-warning: #fbbf24;
  --caomei-color-primary-text: var(--caomei-color-primary);
  --caomei-color-success-text: var(--caomei-color-success);
  --caomei-color-warning-text: var(--caomei-color-warning);
  --caomei-color-danger-text: var(--caomei-color-danger);
  --caomei-color-neutral-text: var(--caomei-color-text-muted);
  --caomei-color-control-border: #67676a;
}
```

`--caomei-color-<tone>` 为**随主题自适应的强调色**（用于边框 / 填充 / soft 底）；文字改用 `--caomei-color-<tone>-text`（文字安全前景，soft / outline / 文本型消费点），交互控件边界用 `--caomei-color-control-border`（≥ 3:1；字段壳、复选框 / 单选 / 开关、按钮、评分空星、指示点、把手等必需边界默认消费该 token；`--caomei-color-border` 仅用于装饰性分隔线 / 面板边界，状态载体型轨道等不在本约定内，枚举面见 `test/contracts/border-contrast.test.ts`）；`--caomei-color-<tone>-foreground` 是**与该 tone 配套的前景色**（tone 作底时的文字 / 图标色，随明暗切换，如暗色 `primary-foreground` 取深色 `#0b0b0d` 以配亮蓝底）；`--caomei-color-<tone>-solid` 为**跨主题稳定的实底背景色**，仅用于 `solid` 变体，固定配 `--caomei-color-on-solid`（保证实底白字对比度）。`neutral` 无强调色，仅提供 `--caomei-color-neutral-solid`。

> 以上 token 片段为节选，完整清单以 `src/styles/theme.css` 为准。断点约定为 sm 640px / md 768px / lg 1024px；`@media` 不支持 CSS 自定义属性，故未定义 `--caomei-breakpoint-*`（详见 [设计规范 §2.3](./design-spec.md)）。

## 3. 主题切换

- 支持方式（**默认亮色**；显式 `.light` / `[data-theme="light"]` 可在开启系统跟随后临时锁定亮色）：
  - `.dark` class（默认，便于 SSR 与手动切换）；
  - `[data-theme="dark"]` 属性；
  - 系统跟随（`prefers-color-scheme: dark`）：需在根元素显式加 `data-scheme="auto"`。
- 预设：根元素 `data-preset="minimal"` / `"caomei"` / `"momei"` / `"sakura"` / `"forest"` / `"ink"`；**缺省即 `minimal`（极简）**——未指定与显式 `minimal` 渲染逐值一致，见 [设计规范 §5](./design-spec.md)。
- Nuxt 模块可配置 `darkMode: 'class' | 'media' | false`（`media` 时模块写入 `data-scheme="auto"` 跟随系统），并可用 `theme` 覆盖 token，详见[架构设计 §5](./architecture.md)；`theme` 的键名与值经受 fail-closed 校验——值含 `;` / `{` / `}`、反斜杠、注释符或换行时构建报错，防止配置注入额外 CSS 声明。
- 提供 `useTheme()` composable 管理当前主题与切换。

## 4. 消费者定制

优先级由低到高：

1. 样式随包自带（需要单独引入基础层时用 `caomei-ui/theme.css`）；
2. 选择预设（根元素 `data-preset="minimal"` / `"caomei"` / `"momei"` / `"sakura"` / `"forest"` / `"ink"`；缺省为 `minimal`）；
3. 覆盖 `--caomei-*` CSS variables 调整视觉；
4. 通过组件 `class` / 样式透传做局部覆盖。

不提供 Tailwind preset 作为内置依赖；如需为 Tailwind 用户提供 token 映射，另作可选文档。

> `solid` 变体的实底色由 `--caomei-color-<tone>-solid` 控制，该组 token 跨主题稳定（不随明暗切换），以保证与 `--caomei-color-on-solid` 的对比度；替换品牌强调色时需同时覆盖对应 `-solid`，并在该色会作为底承载文字 / 图标时一并覆盖 `--caomei-color-primary-foreground`（Nuxt 模块可用 `primary-foreground` 别名，但别名写入的是单条 `:root` 声明、跨明暗同值，需要按明暗分别取值时仍以 CSS 覆盖为准；详见 [设计规范 §2.2](./design-spec.md)）。

### 4.1 表单控件宽度

表单控件默认 `width: 100%` 以适配表单栅格；其中数值输入框与选择器另设可覆盖的默认 `max-width`，避免在宽容器中过度拉伸：

- `--caomei-input-number-max-width`（默认 `12rem`）
- `--caomei-input-number-button-width`（步进按钮宽，默认随组件可用宽度动态：`clamp(24px, 14%, min(控件高度, 44px))`，默认 `12rem` 上限下约 26.6px、宽容器最高 44px，下限 24px；有按钮时外壳左右内边距为 0，数值区优先）
- `--caomei-select-max-width`（默认 `20rem`）

`MultiSelect` / `AutoComplete` 的上限不各自声明默认值，按回退链取 `--caomei-select-max-width`，可用 `--caomei-multi-select-max-width` / `--caomei-auto-complete-max-width` 单独覆盖。

日期与时间文本长度可预见，`DatePicker` / `TimePicker` **不再继承** `--caomei-select-max-width`，而是按内容档位声明默认上限：

- `DatePicker`：日期 `12rem`、含时间 `15rem`、区间 `18rem`、月 / 年粒度 `13rem`（`--caomei-date-picker-max-width` 覆盖）；
- `TimePicker`：含秒 `11.5rem`、只到分钟 `8.5rem`、12 小时制再加 `3.75rem`（`--caomei-time-picker-max-width` 覆盖）。

需要与其它表单控件对齐或撑满所在列时，把对应 token 覆盖为 `100%` / `none`：`Select` 的上限由字段外层 `.caomei-select__field` 承载，`class` / `style` 也落在该元素；覆盖上限请用 token（内联变量或祖先），不要用单类选择器。`MultiSelect` / `AutoComplete` / `DatePicker` / `TimePicker` 直接读取组件内字段的 token，覆盖在组件元素或其祖先上即可。

```css
.caomei-select__field {
  --caomei-select-max-width: none;
}

.caomei-date-picker {
  --caomei-date-picker-max-width: none;
}
```

> `Select` 的宽度上限由字段外层 `.caomei-select__field` 承载（其内为触发器与清除按钮两个兄弟节点），`class` / `style` 也落在该元素，因此内联 `--caomei-select-max-width` 可直接写在组件上；直接写在内层触发器 `.caomei-select` 上不会生效。上述 scoped 规则都以「组件类 + scope 属性」声明 `max-width`，故用单类选择器覆盖 `max-width` 属性会因特异性不足而失效，请改用 token。

文本类控件（`Input` / `Textarea`）默认不设上限，如需限制宽度，在使用层通过容器或 `max-width` 控制即可。

> 这些默认 `max-width` 会改变既有页面中数值输入框 / 选择器 / 日期选择器的宽度；如需保持全宽，请将对应 token 覆盖为 `none`。

### 4.2 组件钩子的集中默认值

下游在组件页「样式定制」表中点名覆盖的 12 个钩子中，9 个的默认值已在 `src/styles/theme.css` 的基线规则中**集中声明**；取值与组件内 `var(…, 回退)` 逐项等价，不改变默认渲染。

| 变量 | 集中声明值 |
| :--- | :--- |
| `--caomei-card-border` / `-radius` / `-shadow` | `--caomei-color-border` / `--caomei-radius-lg` / `--caomei-shadow-sm` |
| `--caomei-data-table-border` / `-head-bg` / `-pagination-justify` | `--caomei-color-border` / `--caomei-color-bg-elevated` / `flex-end` |
| `--caomei-avatar-bg` / `-color` | `--caomei-color-bg-elevated` / `--caomei-color-text-muted` |
| `--caomei-button-wrap-line-height` | `1.25` |

边界：

- 派生值在**声明处**求值。主题 / 密度挂在子树而非声明元素时，需在子树同层一并重设对应派生 token；因此会随祖先 token 联动的派生钩子不得集中到根上（见下条 `--caomei-multi-select-max-width`）。
- `--caomei-card-bg` **有意不集中声明**：默认值随变体不同——`outlined` / `elevated` 回退 `--caomei-color-bg`，`filled` 回退 `--caomei-color-bg-elevated`；根上声明单一值会改掉 `filled` 的背景。需要只覆盖 `filled` 时用 `--caomei-card-filled-bg`（未设置时仍回退 `--caomei-card-bg`，既有覆盖语义不变）。
- `--caomei-date-picker-max-width` **有意不集中声明**：其默认按尺寸档位在组件内给出（日期 12rem / 含时间 15rem / 区间 18rem / 月 · 年 13rem），根上声明会把各档压成同一值；覆盖方式仍为在组件或祖先上设置该变量。
- `--caomei-multi-select-max-width` **有意不集中声明**：默认在组件内回退 `--caomei-select-max-width`（在消费处求值）。根上声明 `var(--caomei-select-max-width)` 会在根元素处解析为 `20rem` 并向下继承，祖先覆盖 `--caomei-select-max-width`（含 `[data-density="touch"]`）便无法带动 `MultiSelect`；覆盖写法为在组件或祖先上设置 `--caomei-select-max-width`（两者联动）或 `--caomei-multi-select-max-width`（仅多选，优先级更高）。
- 集中声明只解决「默认值一处可查」；组件内回退链保留，二者取值必须一致（契约测试 `test/contracts/disclosed-variable-declarations.test.ts` 锁定声明面与三个例外）。

## 5. 响应式

- 单包响应式，不拆移动端包；断点由组件内部媒体查询处理。
- **权威定义**：断点语义（640 / 768 / 1024）、窄屏行为矩阵、验收标准与分批清单见[响应式设计](./responsive.md)；本文档不重述。
- 触摸/鼠标差异由 Reka UI 的指针事件处理，无需额外适配。

### 5.1 浮层滚动锁与布局稳定性

- 模态浮层（Dialog 等）打开时会锁定页面滚动，通常通过移除 `body` 滚动条实现，这会使视口宽度变化。
- `body` 的 `padding-right` 补偿只能稳定文档流（`in-flow`）内容；固定定位或 `100%` 视口元素（如顶部导航）仍会随视口宽度变化，产生布局位移。
- 两类方案互斥：① 保留 `body` padding 补偿——`in-flow` 稳定且遮罩完整，但 fixed 元素随视口宽度变化；② 为基础滚动容器预留 `scrollbar-gutter: stable`——视口宽度稳定，但标准 `position: fixed; inset: 0` 遮罩无法覆盖预留区，出现未遮罩竖条。
- **决策：采用方案 ①**（保留 `body` padding 补偿，不设置 `scrollbar-gutter`）。理由：遮罩保持完整覆盖；「滚动条消失 + fixed / `100%` 视口元素随视口宽度变化」属预期的模态行为（参考同类组件库如 PrimeVue 的模态表现）。该位移须被验证记录，但作为已知预期，不作为缺陷。
- 非模态浮层不得锁 body 滚动：Reka `SelectContent.bodyLock` 默认为 `true`（移除滚动条并补偿 `padding-right`，引发布局跳动）；非模态下拉须显式设为 `false`，需要锁定时再开放。
- 验证要求见[测试规范 §5.1](../standards/testing.md#_5-1-浮层组件的页面稳定性-必测)。
- Reka `DropdownMenu` 以 `modal` prop 控制模态（默认 `true`，会锁定 `body` 并屏蔽外部指针）；非模态下拉应关闭该 prop。

### 5.2 触摸密度轴

`1.1.0` 起提供独立于预设与明暗的**触摸密度轴**：`data-density="touch"` 只覆盖尺寸类 token，可挂在任意祖先元素（token 继承，未设置时逐值等同默认）。

| token | 默认 | `data-density="touch"` |
| --- | --- | --- |
| `--caomei-control-height-sm` / `md` / `lg` | 28 / 36 / 44px | 36 / 44 / 52px |
| `--caomei-font-size-sm` / `md` / `lg` | 12 / 14 / 16px | 14 / 16 / 18px |
| `--caomei-input-number-max-width` | `12rem` | `none` |
| `--caomei-select-max-width` | `20rem` | `none` |

- **不是预设**：不进入 `data-preset` 命名空间，避免与品牌 / 明暗交叉；也不随视口自动切换（窄屏自动切换需由使用方把属性放进媒体查询内的容器）。
- **宽度上限只放开通用选择器**：`MultiSelect` / `AutoComplete` 经回退链继承 `--caomei-select-max-width`，因此同样放开；`DatePicker` / `TimePicker` 使用内容档位默认宽度，不随密度轴放开（触摸下仍放大高度与字号）；`Input` / `Textarea` 本就不设上限。
- **InputNumber 步进按钮**：宽 `clamp(24px, 14%, min(控件高度, 44px))`（见 §4.1）；触摸密度放大控件高度时允许按钮在宽容器中放大到 44px 上限，默认 `12rem` 上限下仍约 26.6px 并优先数值区。
- **浮层面板不穿透**：`Select` / `MultiSelect` / `AutoComplete` / `DatePicker` 的面板经 Portal 挂到 `body`，token 不会从内层容器穿透到面板内容。把属性挂在 `<html>` 时触发器与面板一同生效；挂在局部容器时只有该子树的触发器跟随。
- **命中区不在本轴内**：密度轴只改尺寸，不改变可点范围。P0 的清除 / 关闭按钮与 P1 的表单控件盒另由 `--caomei-hit-target-min`（默认 `24px`，WCAG 2.5.8）与 `.caomei-hit-target` 不可见命中区原语承载，视觉盒不随该轴变化而放大；多行值片的行距 +2px（4 → 6）使相邻 24px 命中区不重叠；调大该 token 时须保证**相邻目标的轴距（`max(|dx|, |dy|)`）不小于该值**，并同时覆盖 `.caomei-tags-input` / `.caomei-multi-select` / `.caomei-auto-complete` 的 `row-gap`（默认行距只按 24px 计算）。P2（行高受限与内联行）已由 Phase 31 M4-1 交付：行高受限目标复用同一 `::after` 原语，普通 Input 由控件盒填满外壳内容高，详见[响应式设计 §3 #16](./responsive.md) / [P2 记录](./governance/2026-11-12-phase31-m4-1-touch-target-p2.md)。
- 使用方视角的用法与示例见[移动端与响应式 §触摸密度轴](../guide/mobile.md)。

### 5.3 动效轴

`1.3.0` 起提供独立于预设、明暗与密度的**动效轴**：`data-motion="expressive"` 启用动效优先模式，缺省 `minimal`。挂载方式与 `data-density` 一致（token 继承，可挂在任意祖先；Portal 面板需把属性挂在 `<html>` 才随根节点生效），**不进入 `data-preset` 命名空间**。

| token | `minimal`（缺省） | `expressive` | 用途 |
| --- | --- | --- | --- |
| `--caomei-motion-duration-instant` | `100ms` | `120ms` | 极短反馈 / 滑动收尾 |
| `--caomei-motion-duration-fast` | `120ms` | `160ms` | 浮层淡入 |
| `--caomei-motion-duration-base` | `150ms` | `220ms` | 颜色 / 边框 / 位移状态 |
| `--caomei-motion-duration-emphasis` | `180ms` | `240ms` | Toast 等强调入场 |
| `--caomei-motion-duration-slow` | `200ms` | `300ms` | 展开 / 收起、面板 |
| `--caomei-motion-duration-slower` | `300ms` | `400ms` | 进度宽度等 |
| `--caomei-motion-ease-standard` | `ease` | `cubic-bezier(0.2, 0, 0, 1)` | 常规进入 / 状态变化 |
| `--caomei-motion-ease-out` | `ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | 浮层 / 一次性入场 |
| `--caomei-motion-ease-in-out` | `ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | 往复 / 循环节奏 |
| `--caomei-motion-ease-linear` | `linear` | `linear` | 匀速（加载指示） |
| `--caomei-motion-distance-sm` | `0px` | `4px` | 轻微位移 |
| `--caomei-motion-distance-md` | `0px` | `8px` | 浮层 / 面板位移 |
| `--caomei-motion-scale-from` | `1` | `0.96` | 浮层缩放入场 |

- **默认零变化**：`minimal` 的时长 / 缓动与迁移前硬编码值逐项等价；未设置 `data-motion` 时渲染与既有版本一致。
- **减弱动效**：`prefers-reduced-motion: reduce` 下全部时长归零（`0s`）、位移归零、缩放回 `1`；组件内显式 `transition: none` / `animation: none` 仍优先。加载类循环动画（spinner / skeleton / indeterminate progress / image pulse）保留组件级降速，不归并为单一 loop token。
- **克制的 expressive**：只调整时长 / 缓动 / 位移 / 缩放，不做弹跳、长时间循环或影响阅读的位移。反馈与浮层（Dialog / ConfirmDialog / Popover / DropdownMenu / Tooltip / Toast / Message / Alert）已消费 `--caomei-motion-distance-*` / `--caomei-motion-scale-from`；`ease-in-out` / `ease-linear` 与表单 / 布局 / 选择器 / 数据展示批次继续扩展。
- **守卫**：`pnpm check:motion-contract` 校验默认 / 轴 / reduce 三组声明、「源码不得出现裸时长（加载类白名单除外）」与**布局属性动画白名单**（`height` / `width` / `top` 等触发布局的过渡与关键帧须逐项登记理由）；`test/contracts/motion-tokens.test.ts` 锁定 token 值，`test/e2e/focus-and-motion.e2e.ts` 验证轴切换与 reduce 的真实计算值。
- **验收分层**：L1 静态守卫（上述 `check:motion-contract`）→ L2 组件单测 → L3 Playwright 时间轴（`focus-and-motion` / `overlay-motion` / `navigation-motion` / `motion-acceptance`）→ L4 人工复核（清单与录屏见 [M6-1 记录](./governance/2026-11-09-phase29-m6-1-motion-acceptance.md)）。时间轴用例按需用 `getAnimations()` / `pause()` / `currentTime` 采样中间帧（`motion-acceptance` 已统一走采样装置，`navigation-motion` / `overlay-motion` 亦有同类用法），不用 `sleep` 等待；其余 L3 以计算值与动画名判定。
- **性能与无障碍**：长任务只做宽松冒烟（单条 > 1.5s 阻断，> 50ms 记录），主观流畅度交 L4；`reduce` 下不得有位移 / 缩放，无限循环动画不快于 3 次 / 秒，焦点环不因动效延迟。
- **文档站与审查页**：文档站的 VitePress 默认主题在系统「减少动态效果」下注入 `* { transition-duration: 0s !important; animation-duration: 1ms !important }`，演示区只按组件恢复部分 `animation`，过渡与未登记组件会被压平——这是无障碍行为，不是渲染缺陷。目视审查请用独立页面：`pnpm review:motion`（开发态，`playground/motion.html`）或 `pnpm review:build` 产出可双击打开的单文件 `artifacts/motion-review/site/motion-review.html`。两页都不加载文档站样式，会显示当前系统偏好、逐项 token 值与「减少动效」说明，并自动演示一轮；开发态页面尊重系统 reduce（需在系统设置或 DevTools → Rendering 关闭后刷新），单文件则为审查用途移除了 reduce 规则、始终播放动画（真实 reduce 行为以开发态页面与自动测试为准）。

<demo
    vue="../examples/theming/motion.vue"
    ssg="true"
/>

## 6. 无障碍

- 基于 Reka UI 的无障碍语义（ARIA、键盘导航、焦点管理）。
- 组件必须保证键盘可达与焦点可见。
- 可选引入 axe-core 做自动化 a11y 回归（见 Backlog）。

## 7. 对比度实测约定

- 实测须在**同一页面状态内**切换 token（注入旧值 → 清除注入读新值），并在测量期禁用 `transition` / `animation`；否则会采到过渡中间态，得到并不存在的差值。
- 不要用 `git stash` 造「改前」状态重跑：Vite 的 mtime 缓存会让服务端仍发旧 CSS（改前 = 改后）。取证脚本应内置 **token 自检**（读取根元素 computed 自定义属性并断言期望值），不符即让证据作废退出。
- 改动前景 token 前须全库枚举三类消费点：① `-solid` 实底 + `on-solid`；② 自适应底 + `-foreground`；③ **就地覆写**（如 `--caomei-color-primary: var(--caomei-color-danger-solid)`，前景仍走全局 token）。
- 暗色下两类 token 不得共用同一前景：**自适应主色**取亮色变体作文字 / 边框（配深色前景），**跨主题稳定实底**保持品牌色（配 `on-solid` 白字）；否则必有一侧掉到 AA 以下。
