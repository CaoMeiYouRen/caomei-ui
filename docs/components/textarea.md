# Textarea 多行输入

多行文本输入框，适用于备注、描述等场景。

## 基础用法

通过 `v-model` 双向绑定输入值。

<demo
    vue="../examples/textarea/basic.vue"
    ssg="true"
/>

## 尺寸与行数

通过 `size` 切换尺寸，`rows` 控制初始可见行数。

<demo
    vue="../examples/textarea/sizes.vue"
    ssg="true"
/>

触摸设备上可在祖先元素设置 `data-density="touch"`，统一放大该子树内的控件高度与字号；密度轴与 `size` 档位正交，详见[触摸密度轴](../guide/mobile.md#触摸密度轴与尺寸覆盖)。

## 自动增高

设置 `autoResize` 后，高度随内容自动增减，不再出现滚动条；`rows` 仍作为初始最小高度，`resize` 会固定为 `none`（手动拖拽的尺寸会在下一次测量时被覆盖）。

<demo
    vue="../examples/textarea/auto-resize.vue"
    ssg="true"
/>

> 高度不设上限，需要封顶时在使用层给 `.caomei-textarea__control` 叠加 `max-height`（超出后由原生 `overflow-y: auto` 滚动）。

## 状态与调整尺寸

`disabled` 禁用、`readonly` 只读、`invalid` 标记校验失败；`resize` 控制是否允许手动调整尺寸。

<demo
    vue="../examples/textarea/states.vue"
    ssg="true"
/>

## 无障碍

- `label` 用于无可见标签时提供可访问名，映射为 `aria-label`；`label` 优先级高于透传的 `aria-label`，未提供（或为空）时透传值生效。
- `invalid` 时输出 `aria-invalid="true"`。
- `class` 落在根元素；`maxlength` / `required` 等原生属性透传到内部 `textarea`。

## 事件与暴露

除 `update:modelValue` 外，还提供 `focus`、`blur`、`change`；并通过 `defineExpose` 暴露 `focus()` / `blur()` 与内部 `textareaRef`。

> 宽度：默认 `width: 100%` 以适配表单栅格；如需限制宽度，在使用层通过容器或 `max-width` 控制（详见[主题与样式设计 §4.1](../design/theming.md)）。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `auto-resize` | `autoResize`（默认 `false`；开启时 `resize` 固定 `none`，`rows` 为初始最小高度；不设上限，封顶由使用层叠加 `max-height`） |
| `size`（`small` / `large`） | `size`（`sm` / `lg`） |
| `invalid` | 同名 |
| `fluid` | 删除：默认 `width: 100%` |
| `rows` / `placeholder` / `name` / `id` | 同名 |

**未实现**：`variant`（`outlined` / `filled`）、`formControl`。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

## 移动端适配

- 320 / 390 / 768 三档 `width: 100%`，上限由使用方容器决定，无专属窄屏规则（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 开启 `autoResize` 后高度随内容增长、不出现滚动条（`rows` 为初始最小高度），封顶由使用方叠加 `max-height`；窄屏不产生横向滚动。
- `data-density="touch"` 下最小高度与字号放大（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。

<ComponentApi name="textarea" />
