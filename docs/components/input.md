# Input 输入框

输入框用于接收用户的单行文本输入。

## 基础用法

通过 `v-model` 双向绑定输入值。

<demo
    vue="../examples/input/basic.vue"
    ssg="true"
/>

## 尺寸

通过 `size` 切换尺寸，支持 `sm` / `md` / `lg`。

<demo
    vue="../examples/input/sizes.vue"
    ssg="true"
/>

触摸设备上可在祖先元素设置 `data-density="touch"`，统一放大该子树内的控件高度与字号；密度轴与 `size` 档位正交，详见[触摸密度轴](../guide/mobile.md#触摸密度轴与尺寸覆盖)。

## 移动端适配

- 320 / 390 / 768 三档 `width: 100%`，上限由使用方容器或 `max-width` 决定（见上文「尺寸」），无专属窄屏规则（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 触摸密度下控件高度与字号放大到 44px / 16px，避免 iOS 聚焦时页面缩放（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。
- 字段外壳的命中区随控件盒铺满内容高（P1 字段族内联行已交付），视觉盒不变。

## 状态

`disabled` 禁用、`readonly` 只读、`invalid` 标记校验失败（映射 `aria-invalid`）。

<demo
    vue="../examples/input/states.vue"
    ssg="true"
/>

## 可清除

设置 `clearable` 后，有值时显示清除按钮；点击会清空值并抛出 `clear` 事件。

<demo
    vue="../examples/input/clearable.vue"
    ssg="true"
/>

## 前后缀与密码

通过 `prefix` / `suffix` 插槽在输入框两侧放置图标或文本；`type="password"` 即为密码框，带可见性切换的增强封装见 [Password](./password.md)。

<demo
    vue="../examples/input/slots.vue"
    ssg="true"
/>

## 样式定制

Input 复用共享字段外壳的 `--caomei-field-*` 变量；表面状态额外提供以下别名（默认值保持不变）：

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-input-bg` / `--caomei-input-bg-hover` / `--caomei-input-bg-active` | 字段背景 / 文本色 4% 混合 / 文本色 8% 混合 | 默认 / hover / active 背景 |
| `--caomei-input-border` / `--caomei-input-border-hover` / `--caomei-input-border-active` | 控件边界色 / 文本色 16% 混合 / 文本色 24% 混合 | 默认 / hover / active 边框 |
| `--caomei-input-radius` | `--caomei-radius-md` | 圆角 |
| `--caomei-input-gap` | `--caomei-space-1` | 前缀 / 后缀与输入框间距 |
| `--caomei-input-padding-end` | 字段外壳横向内边距 | 右侧内边距（为清除按钮预留） |
| `--caomei-input-disabled-bg` | `--caomei-color-bg-elevated` | 禁用态背景 |

hover / active 在 `:focus-within`、禁用与只读态下不生效，避免覆盖聚焦描边与既有语义。

## 无障碍

- `label` 用于无可见标签时提供可访问名，映射为 `aria-label`。请使用该 prop；`label` 优先级高于透传的 `aria-label`，未提供（或为空）时透传值生效。
- `invalid` 时输出 `aria-invalid="true"`，配合外部错误文案使用。
- 清除按钮使用内建多语言标签，可通过 `clearLabel` 覆盖。
- `class` 落在根元素；`maxlength` / `required` / `aria-describedby` 等原生属性透传到内部 `input`。

## 事件

除 `update:modelValue` 外，还提供 `focus`、`blur`、`change`、`enter`、`clear`；并通过 `defineExpose` 暴露 `focus()` / `blur()`。

> 宽度：默认 `width: 100%` 以适配表单栅格；如需限制宽度，在使用层通过容器或 `max-width` 控制（详见[主题与样式设计 §4.1](../design/theming.md)）。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `<InputText>` | `<CaomeiInput>` |
| `size`（`small` / `large`） | `size`（`sm` / `lg`） |
| `invalid` | 同名（映射 `aria-invalid`） |
| `fluid` | 删除：默认 `width: 100%`，需要固定宽度时在使用层约束（见[主题与样式 §4.1](../design/theming.md)） |
| `name` / `id` | 同名 |
| `aria-label` | `label`（不可见可访问名） |
| 无 | `clearable`（含清除按钮与 `clear` 事件）、`type`、`readonly`、`autocomplete` 与 `#prefix` / `#suffix` 插槽为本库新增 |

**未实现**：`variant`（`outlined` / `filled`）、`formControl`。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

<ComponentApi name="input" />
