# Combobox 组合框

组合框基于 Reka UI `Combobox` 封装：输入框可直接键入关键字**筛选**选项，模型只能取自 `options`（单值，未选择为 `null`）。与 AutoComplete 的差别是**不接受自由文本**，与 Select 的差别是**输入框始终可编辑**。

## 基础用法

`v-model` 绑定单个选项值（字符串或数字）；展开后键入关键字过滤本地选项，关闭态输入框显示选中项文本。

<demo
    vue="../examples/combobox/basic.vue"
    ssg="true"
/>

## 对象选项

`options` 可传入任意对象，通过 `optionLabel` / `optionValue` 指定显示文本与值的字段名（也可传入取值函数）；值支持字符串与数字，解析不到值的选项不渲染。

<demo
    vue="../examples/combobox/object-options.vue"
    ssg="true"
/>

## 清除

`showClear` 在**有选中值且未禁用**时显示清除按钮，点击后模型置为 `null` 并把焦点交回输入框；关闭态清除不会展开面板。按钮可访问名默认取当前语言的「清除」，可用 `clearLabel` 覆盖。

<demo
    vue="../examples/combobox/clear.vue"
    ssg="true"
/>

## 状态与尺寸

`disabled` 禁用、`invalid` 标记校验失败（映射 `aria-invalid`）；`size` 支持 `sm` / `md` / `lg`。

<demo
    vue="../examples/combobox/states.vue"
    ssg="true"
/>

## 与相近组件的区别

| 组件 | 输入行为 | 模型取值 |
| :--- | :--- | :--- |
| `Select` | 触发器不可输入，只能从面板选择 | 选项值 |
| `MultiSelect` | 可输入筛选，选中项以值片呈现 | 选项值数组 |
| `AutoComplete` | 输入自由文本，建议可选可不选 | **任意字符串** |
| `Combobox` | 可输入筛选；关闭态显示选中项文本 | **只能取自 `options`**（单值） |

判据是**提交语义**：需要「值必须在受控集合内」时用 Combobox；需要自由录入时用 AutoComplete；多值用 MultiSelect。

## 表单与无障碍

- `name` 由 Reka 生成隐藏表单控件，`required` 直接作用于它（需同时提供 `name`）。
- `label` 映射为输入框的 `aria-label`；`id` 落在输入框，便于 `<label for>` 关联。
- 展开时输入框清空搜索词（可立即筛选，高亮停在已选项），键入即筛选；`Esc` 关闭并把焦点归还输入框，展开态按 `Tab` 收起面板并移交焦点到下一个控件。
- 输入框受控搜索词不对外暴露：过滤只影响面板显示，不会改写模型。
- `#option` 插槽可自定义选项内容（收到原始选项与 `selected`）；过滤仍以 `optionLabel` 文本为准。
- 空字符串选项会被丢弃并在开发期告警（与 `Select` 默认口径一致，不提供 `allowEmptyValue`）。

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-combobox-item-highlighted-bg` | 文本色 8% 混合 | 选项悬停 / 键盘高亮背景 |
| `--caomei-combobox-item-selected-bg` | `primary` 10% 混合 | 已选项背景 |
| `--caomei-combobox-item-selected-color` | `--caomei-color-primary-text` | 已选项文字色 |
| `--caomei-combobox-item-selected-highlighted-bg` | `primary` 16% 混合 | 已选项悬停 / 键盘高亮背景 |

## 移动端适配

触摸屏上组件随宽度收敛、面板落在视口内；如需更大的触摸目标，在祖先元素设置 `data-density="touch"`，详见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)。

<ComponentApi name="combobox" />
