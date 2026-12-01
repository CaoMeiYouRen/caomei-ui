# ToggleButton 开关按钮

开关按钮用于在单个按钮上切换按下 / 未按下状态（如工具条中的加粗、斜体），基于 Reka UI Toggle 封装。

## 基础用法

`v-model` 双向绑定按下态（`boolean`）；无可见文本时应通过 `label` 提供可访问名。

<demo
    vue="../examples/toggle-button/basic.vue"
    ssg="true"
/>

## 图标用法

仅图标时用 `label` 提供可访问名。

<demo
    vue="../examples/toggle-button/icon.vue"
    ssg="true"
/>

## 两态文案

`onLabel` / `offLabel` 分别指定按下与未按下时的可见文本；**两者需同时提供**才生效，只提供其一时按无文案处理；默认插槽优先于两态文案。

> 与 PrimeVue 的差异（有意）：PrimeVue 为两态文案内建 `Yes` / `No` 默认值，本库不内建任何默认文案，因此两 prop 都未提供时渲染默认插槽（缺省为空）。

<demo
    vue="../examples/toggle-button/labels.vue"
    ssg="true"
/>

## 尺寸

通过 `size` 切换尺寸，支持 `sm` / `md` / `lg`。

<demo
    vue="../examples/toggle-button/sizes.vue"
    ssg="true"
/>

触摸设备上可在祖先元素设置 `data-density="touch"`，统一放大该子树内的控件高度与字号；密度轴与 `size` 档位正交，详见[触摸密度轴](../guide/mobile.md#触摸密度轴与尺寸覆盖)。

## 状态

按下态由 `v-model` 决定；`disabled` 禁用交互。

<demo
    vue="../examples/toggle-button/states.vue"
    ssg="true"
/>

## 无障碍

- 控件渲染为原生 `<button>`（隐式 button 角色），`aria-pressed` 输出 `true` / `false`。
- 支持键盘聚焦与空格 / 回车切换。
- 可见文本即其可访问名；仅图标时用 `label` 提供可访问名（映射 `aria-label`）。
- 提供两态文案时可见文本随按下态切换，可访问名随之变化；需要固定可访问名时用 `label` 覆盖。
- 同时提供可见文本与 `label` 时，`label` 应包含或等于可见文本，避免可访问名与可见文案分叉（WCAG 2.5.3）。
- 聚焦时显示 `:focus-visible` 描边，并遵循 `prefers-reduced-motion`。

## 表单集成

本组件不提供原生表单提交能力（Reka UI Toggle 在表单内生成的隐藏输入语义不完整）；需要参与表单提交的开关请使用 Switch 或 Checkbox。

## 移动端适配

- 320 / 390 / 768 三档随容器收敛，无专属窄屏规则：按钮高度取 `--caomei-toggle-button-height`（按 `size` 档映射控件高度 token），宽度由内容与容器决定（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- `data-density="touch"` 下高度与字号随档位放大（触摸档 36 / 44 / 52px，见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。
- 已知边界：三档未单独实测。

## 样式定制

样式基于 CSS variables，保持低特异性便于覆盖：

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-toggle-button-gap` | `--caomei-space-1` | 图标与文本间距 |
| `--caomei-toggle-button-radius` | `--caomei-radius-md` | 圆角 |
| `--caomei-toggle-button-height` | 由 `size` 档位决定 | 高度（sm 28 / md 36 / lg 44） |
| `--caomei-toggle-button-padding-x` | 由 `size` 档位决定 | 水平内边距（sm 8 / md 12 / lg 16） |
| `--caomei-toggle-button-padding-y` | `0` | 垂直内边距 |
| `--caomei-toggle-button-font-size` | 由 `size` 档位决定 | 字号（sm 12 / md 14 / lg 16） |
| `--caomei-toggle-button-active-bg` | `--caomei-color-primary` | 按下态背景与描边色 |
| `--caomei-toggle-button-active-color` | `--caomei-color-primary-foreground` | 按下态文字色 |

> 档位派生变量（`height` / `padding-x` / `font-size`）由组件在自身元素上声明，需在 `.caomei-toggle-button` 元素本身上覆盖，写在 `:root` 等祖先层不会生效。

```css
.caomei-toggle-button {
    --caomei-toggle-button-active-bg: #16a34a;
    --caomei-toggle-button-radius: 999px;
}
```

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `on-label` / `off-label` | `onLabel` / `offLabel`（**需同时提供**才渲染两态文案，否则回退默认插槽） |
| `aria-label` | `label`（不可见可访问名） |
| `disabled` | 同名 |
| `size`（`small` / `large`） | `size`（`sm` / `lg`） |
| 无 | 默认插槽承载图标与内容（图标用 `@lucide/vue` 组件表达） |

**已知差异（有意）**：PrimeVue 为两态文案内建 `Yes` / `No` 默认值，本库**不内建任何默认文案**。

**未实现**：`on-icon` / `off-icon`（字符串图标名；图标请用默认插槽内的 `@lucide/vue` 组件表达，不新增 `#icon` 插槽）。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

<ComponentApi name="toggle-button" />
