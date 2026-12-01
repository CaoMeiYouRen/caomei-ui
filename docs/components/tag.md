# Tag 标签

标签用于对内容进行分类或标记，支持语义色调、多种变体与可关闭交互。

## 基础用法

<demo
    vue="../examples/tag/basic.vue"
    ssg="true"
/>

## 色调

通过 `tone` 切换语义色调，支持 `neutral` / `primary` / `success` / `warning` / `danger`。

<demo
    vue="../examples/tag/tones.vue"
    ssg="true"
/>

## 变体与尺寸

通过 `variant` 切换 `soft` / `solid` / `outline`，通过 `size` 切换 `sm` / `md` / `lg`，通过 `rounded` 切换胶囊形态（圆角取 `--caomei-radius-full`）。

<demo
    vue="../examples/tag/variants.vue"
    ssg="true"
/>

> soft / outline 的文本色按 `tone` 取 `--caomei-color-<tone>-text`（`neutral` 为 `--caomei-color-neutral-text`）；需要单独覆盖时用组件内变量 `--caomei-tag-text`。

触摸设备上可在祖先元素设置 `data-density="touch"`，统一放大该子树内的控件高度与字号；密度轴与 `size` 档位正交，详见[触摸密度轴](../guide/mobile.md#触摸密度轴与尺寸覆盖)。

## 可关闭

设置 `closable` 后显示关闭按钮，点击抛出 `close` 事件由父级处理移除。

<demo
    vue="../examples/tag/closable.vue"
    ssg="true"
/>

## 长文本截断与提示

标签文本在容器内放不下时单行省略，悬停显示全文；装得下时完全静默（元素上不会出现 `aria-describedby`）。触发条件是标签被父容器约束宽度——组件自身已声明 `max-width: 100%`，可用 `--caomei-tag-label-max-width`（默认 `100%`）把上限收紧到固定值。

- 提示内容取标签的可见文本；触发器是文本盒本身、不可聚焦，因此只覆盖指针悬停（读屏不受影响，截断只是视觉裁切）。
- 全局关闭：根部 `CaomeiTooltipProvider` 传 `:disabled="true"`。

## 无障碍

- 关闭按钮使用内建多语言标签，可通过 `closeLabel` 覆盖。
- `disabled` 时关闭按钮不可交互且不抛出 `close`。
- 可通过 `icon` 插槽在文本前放置图标。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `severity` | `tone`（`secondary` / `contrast` → `neutral`、`success` → `success`、`warn` / `warning` → `warning`、`danger` → `danger`、`info` → `primary`） |
| `value` | 默认插槽 |
| `icon`（字符串图标名） | `#icon` 插槽（传 `@lucide/vue` 组件） |
| `rounded` | `rounded` |
| 无 | `variant`（`soft` / `solid` / `outline`）、`size`（`sm` / `md` / `lg`）、`closable`（含 `close` 事件）为本库新增 |

**已知差异（有意）**：不提供 `severity` / `value` 的别名或 prop——语义色走 `tone`、内容走默认插槽；`variant`（`soft` / `solid` / `outline`）为本库新增的形态表达，`secondary` / `contrast` / `info` 的色级映射为有损近似；Tag 无 `error` 用量（通用语义色映射见[复核台账 §4.3](../design/governance/2026-09-14-momei-usage-audit.md)）；PrimeVue Tag 无 `outlined` prop（其功能 props 仅 `value` / `severity` / `rounded` / `icon`，`variant` 为本库新增的形态表达）；`info` tone 见[设计规范 §9 未决项](../design/design-spec.md)。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

## 移动端适配

- 320 / 390 / 768 三档随内容自适应：标签为 `inline-flex`，高度取 `--caomei-tag-height`（回退控件档 token），父容器约束宽度时组件自身单行省略并悬停提示全文（`--caomei-tag-label-max-width` 可收紧上限）（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 关闭按钮经 `caomei-hit-target` 维持 ≥24×24（P0 已交付），视觉盒不变；标签文本 `white-space: nowrap`，组件内不换行、不滚动。
- 字号取 `--caomei-tag-font-size`，`data-density="touch"` 下随档位放大（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。

<ComponentApi name="tag" />
