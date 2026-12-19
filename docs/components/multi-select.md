# MultiSelect 多选选择器

多选选择器基于 Reka UI `Combobox` 封装，支持多选、`v-model` 数组、已选项标签与输入过滤。展开后可直接输入关键字筛选本地选项。

## 基础用法

通过 `v-model` 绑定值数组（字符串或数字）；已选项以标签展示，标签上的移除按钮按值过滤。

<demo
    vue="../examples/multi-select/basic.vue"
    ssg="true"
/>

## 对象选项

`options` 可传入任意对象，通过 `optionLabel` / `optionValue` 指定显示文本与值的字段名（也可传入取值函数）；值支持字符串与数字。

<demo
    vue="../examples/multi-select/object-options.vue"
    ssg="true"
/>

> 字段解析：`optionLabel` / `optionValue` 字符串形态支持 `a.b` 点号嵌套路径；`optionValue` 解析结果不是字符串 / 数字（如 `null`、布尔、字段缺省）时该选项**不渲染**，`optionLabel` 解析不到文本时该项文本为空。
>
> 选项值默认不能为空字符串：`value` 为空串的选项默认按契约外值处理——该选项**不渲染**，并在开发期通过 `console.warn` 提示（带选项序号，`NODE_ENV === 'production'` 时静默）。需要把空串作为真实选项值时开启 `allowEmptyValue`：空串项可正常增删，模型中出现 `''`；未选择仍是 `[]`，清除也写 `[]`。
>
> ```vue
> <CaomeiMultiSelect v-model="tags" :options="tagOptions" allow-empty-value />
> ```
>
> 开启后内部会保留一个字符串来承载空串（不对外暴露、不写入模型与表单）；普通选项的值恰好等于该保留字符串时会被丢弃并告警。

## 清除

`showClear` 在**有选中项且未禁用**时显示清除按钮（不要求 `options` 非空，选项未加载或选中值不在 `options` 内时同样可清除），点击后模型置为空数组并把焦点交回输入框；按钮可访问名默认取当前语言的「清除」，可用 `clearLabel` 覆盖。

<demo
    vue="../examples/multi-select/clear.vue"
    ssg="true"
/>

## 自定义选项

`#option` 插槽用于自定义面板选项内容，收到 `option`（**原始**选项对象）与 `selected`（是否为当前选中项）；未提供时回退渲染映射后的显示文本。

<demo
    vue="../examples/multi-select/option-slot.vue"
    ssg="true"
/>

> 选项过滤仍使用 `optionLabel` 映射出的文本（Reka 以文本快照支撑输入过滤），插槽内容只影响面板显示。

## 状态与尺寸

`disabled` 禁用、`invalid` 标记校验失败（映射 `aria-invalid`）；`size` 支持 `sm` / `md` / `lg`。

<demo
    vue="../examples/multi-select/states.vue"
    ssg="true"
/>

触摸设备上可在祖先元素设置 `data-density="touch"`，统一放大该子树内的控件高度、字号与内容型宽度上限；密度轴与 `size` 档位正交，详见[触摸密度轴](../guide/mobile.md#触摸密度轴与尺寸覆盖)。

## 表单与无障碍

- 在 `<form>` 内提供 `name` 时会为每个选中值生成一个表单控件，命名形如 `name[index]`，可直接被表单收集。
- `required` 作用于隐藏表单控件（需同时提供 `name`），未选择任何项时触发原生表单校验失败。开启 `allowEmptyValue` 后表单值由本组件的隐藏输入提交，原生 `required` 校验不生效，需在提交前自行校验。
- `label` 映射为内层输入框的 `aria-label`；`id` 也落在内层输入框，便于 `<label for>` 关联。
- 注意：`maxlength` 等原生属性透传到的是**搜索输入框**而非所选值文本，仅影响过滤输入长度。
- 展开触发器默认可访问名为「展开选项」，可用 `openLabel` 覆盖（覆盖 Reka 内建英文名）。
- 移除按钮可访问名为「移除 + 选项文本」，前缀可用 `removeLabel` 覆盖；无匹配选项时显示「无匹配选项」，可用 `emptyLabel` 覆盖。
- 清除按钮在 `showClear` 且有选中项时渲染，可访问名默认为「清除」，可用 `clearLabel` 覆盖；清除后焦点回到搜索输入框。
- 展开时默认不锁定页面滚动（`bodyLock=false`），避免滚动条消失引起布局跳动；需要时可通过 `bodyLock` 开启。

## 范围说明

- 仅支持本地过滤与扁平选项；**不做分组、远程搜索与虚拟滚动**（长列表可按需在后续迭代补齐）。
- 值不在 `options` 中时，该值不渲染标签，但仍保留在 `v-model` 数组中。

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-multi-select-max-width` | `--caomei-select-max-width` | 字段最大宽度 |
| `--caomei-multi-select-item-highlighted-bg` | 文本色 8% 混合 | 悬停 / 键盘高亮背景 |
| `--caomei-multi-select-item-selected-bg` | `primary` 10% 混合 | 已选项背景 |
| `--caomei-multi-select-item-selected-color` | `--caomei-color-primary-text` | 已选项文字色 |
| `--caomei-multi-select-item-selected-highlighted-bg` | `primary` 16% 混合 | 已选项悬停 / 键盘高亮背景 |

```css
.caomei-multi-select {
    --caomei-multi-select-max-width: 24rem;
}
```

> 上限覆盖：`--caomei-multi-select-max-width` 未设置时在组件内回退 `--caomei-select-max-width`（在消费处求值）。在祖先上覆盖 `--caomei-select-max-width`（如 `none` / `100%`）会同时带动 `Select` 与 `MultiSelect`；只需调整多选时设置 `--caomei-multi-select-max-width`，优先级更高。

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `options` | 同名 |
| `option-label` / `option-value` | `optionLabel` / `optionValue`（字段名或取值函数，支持 `a.b` 点号路径） |
| `optionDisabled` | 选项对象的 `disabled` 字段 |
| `showClear` | `showClear`（有选中项且未禁用时显示；清除后模型置为**空数组**、焦点交回搜索输入框） |
| `fluid` | 删除：默认带 `20rem` 上限，需要真正全宽时覆盖 `--caomei-select-max-width` 为 `none` |
| `inputId` | `id`；`aria-label` → `label` |
| `size`（`small` / `large`） | `size`（`sm` / `lg`） |
| 无 | `#option` 插槽（收原始选项对象与选中态）为本库新增 |

**与 PrimeVue 的三点差异（均属有意）**：① `#option` 额外提供的 `index` 本库未提供（仅用 `option` / `selected` 的写法可直接迁移）；② 清除按钮为字段内的常规 flex 成员（本组件字段可多行换行，绝对定位会压住标签），非 PrimeVue 的绝对定位形态；③ 清除按钮显隐条件为 `showClear && 有选中项 && 未禁用`，不附加 PrimeVue 的「`options` 非空」与 `loading` 条件。

**未实现**：`filter`（面板内搜索）、`display`（固定为 chip 形态）/ `maxSelectedLabels` / `selectedItemsLabel`、`optionGroupLabel` / `optionGroupChildren`、`scrollHeight` / `dataKey`、`variant`（`outlined` / `filled`）、`appendTo` 与面板样式 / 类名透传。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

## 移动端适配

- 320 / 390 / 768：面板宽取 `max(触发器宽, 内容宽)` 且不超过可用宽，`min-width` 取 `min(触发器宽, 可用宽)`，长选项省略号截断（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 字段默认带 `20rem` 上限（`--caomei-multi-select-max-width` / `--caomei-select-max-width`），窄屏可覆盖为 `none` 铺满所在列；`data-density="touch"` 下该上限自动放开为 `none`，控件高度与字号放大（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。
- 值片删除按钮经 `caomei-hit-target` 维持 ≥24×24（P0 已交付），多行值片行距 +2px 使相邻命中区不重叠。

<ComponentApi name="multi-select" />
