# InputGroup 输入框组合

输入框组合把多个表单控件拼接为单一控件外观：自动消除相邻重复边框与内侧圆角，并让输入类成员占满剩余宽度。

## 基础用法

组合输入框与图标按钮，按钮点击后回填内容：

<demo
    vue="../examples/input-group/basic.vue"
    ssg="true"
/>

## 与选择器组合

任意表单控件均可作为成员，例如选择器 + 操作按钮：

<demo
    vue="../examples/input-group/with-select.vue"
    ssg="true"
/>

## 垂直组合

`orientation="vertical"` 让成员纵向堆叠（常用于输入框 + 通栏按钮）：

<demo
    vue="../examples/input-group/vertical.vue"
    ssg="true"
/>

## 边框拼接约定

- 成员按 DOM 顺序拼接：首成员保留起始侧圆角、末成员保留结束侧圆角，中间成员去圆角。
- 组内圆角：组合首尾外侧圆角由 `--caomei-input-group-radius` 定制，连接侧恒为 0；成员自身与其内层元素的圆角由拼接规则接管（`Select` 的可见圆角在内层触发器上，跟随成员根元素取值）。
- 相邻成员以 `-1px` 外边距重叠边框，避免出现 2px 双线；聚焦成员会自动抬升到相邻边框之上。
- 输入类成员（`Input` / `InputNumber` / `Select` / `MultiSelect` / `Textarea`）自动占满剩余宽度，并解除成员自身的 `max-width` 限制（`Select` / `InputNumber` 默认封顶），使组合真正铺满；该规则以更高特异性直接置 `max-width: none`，故组内覆盖 `--caomei-select-max-width` 一类成员级宽度上限变量同样不生效。
- 其余成员不参与铺满：`Button` 等按内容宽度；`AutoComplete` 与 `DatePicker` 保留自身宽度上限（`DatePicker` 默认 `20rem`，见[主题与样式设计 §4.1](../design/theming.md)），在组合中不占满剩余宽度。

## 无障碍

- 容器仅承担布局职责，不改变成员的语义、焦点顺序与 ARIA 属性。
- 只放图标按钮时，请为按钮提供可访问名（如 `Button` 的 `label`）。

## 移动端适配

- 320 / 390 / 768 三档 `width: 100%`：成员保持自身内容宽度（`flex-shrink: 0`），输入类成员 `flex: 1 1 auto` + `width: 1%` 占满剩余宽度，并解除成员自身 `max-width`（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 组不换行、不加组级溢出滚动：极窄容器下先压缩输入区，前缀 / 后缀按钮按内容宽度保留。
- `data-density="touch"` 下成员高度与字号随档位放大（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。

## 样式定制

样式基于 CSS variables，保持低特异性便于覆盖：

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-input-group-radius` | `--caomei-radius-md` | 组合首尾外侧圆角 |

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `<InputGroup>`（无 props，仅负责拼接成员） | `CaomeiInputGroup`（无 props 的拼接语义一致） |
| 无 | `orientation`（`horizontal` / `vertical`）为本库新增 |

**边框拼接约定**：圆角去重与「剩余宽度」规则按**成员根元素**生效；选择器家族（`Select` / `MultiSelect` / `AutoComplete` / `DatePicker`）保留自身的宽度上限、不自动铺满，需要铺满时覆盖对应上限 token（见组件页「边框拼接约定」）。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

<ComponentApi name="input-group" />
