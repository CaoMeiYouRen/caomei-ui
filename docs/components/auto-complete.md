# AutoComplete 自动补全

> 迁移：PrimeVue `Select filter`（可搜索单选）对应本组件；注意本组件支持自由输入（回车 / 失焦提交任意文本），若要求取值必须来自选项列表，见 [Backlog](../plan/backlog.md) 的「AutoComplete 严格选项模式」。

自动补全是一个「异步建议 + 自由输入」的输入框：既可以从建议列表中选择，也可以直接输入任意文本作为值。基于 Reka UI Combobox 封装。

## 基础用法

`v-model` 在单选模式下为 `string`。点击右侧触发器或聚焦输入框都会展开建议面板，输入关键字会按 `label` 过滤。

<demo
    vue="../examples/auto-complete/basic.vue"
    ssg="true"
/>

列表项可以是字符串（`label` 与 `value` 相同），也可以是 `{ label, value, disabled? }` 对象。`value` 默认需为非空字符串且在单个组件内唯一；空串建议项默认不渲染并在开发期通过 `console.warn` 提示（`NODE_ENV === 'production'` 时静默）。开启 `allowEmptyValue` 后空串项可正常渲染与选中，模型回写 `''`，此时「未选择」为 `undefined`（多选为 `[]`），清除按钮写 `undefined`；内部保留值（不对外暴露）与某个普通建议项的值相同时，该建议项会被丢弃并告警。
>
> ```vue
> <CaomeiAutoComplete v-model="filter" :options="filterOptions" allow-empty-value />
> ```

## 异步建议

监听 `complete` 事件按需拉取建议：输入停顿 `debounce` 毫秒（默认 300ms）后触发，参数为当前输入文本。加载期间通过 `loading` 展示加载指示。

<demo
    vue="../examples/auto-complete/async.vue"
    ssg="true"
/>

> 连续输入会重置计时器，只在真正停顿后触发一次 `complete`。
>
> 默认情况下 Reka 会再按 `label` 对建议做一次客户端过滤，服务端模糊 / 语义检索返回但 `label` 不含关键字的建议会被滤除。此类场景请开启 `ignore-filter`（跳过客户端过滤），并自行保证服务端返回结果的相关性。

## 多选

`multiple` 开启多选，此时 `v-model` 为 `string[]`，已选项以标签展示并可逐个移除；输入框在没有标签时才显示占位文本。

<demo
    vue="../examples/auto-complete/multiple.vue"
    ssg="true"
/>

## 自由输入与清除

- 单选模式下，输入自由文本后按 `Enter` 或失焦，会把文本提交为 `modelValue`（若当前有高亮建议项，则优先选中该建议）。
- 选中建议项时提交其 `value`，并把输入框回显为对应 `label`。
- 单选且 `clearable`（默认 `true`）时，有值会显示清除按钮；`clearable` 为 `false` 或多选模式不显示。
- `complete` 在输入停顿后触发，`select` 在提交一个值（选中建议或提交自由文本）时触发；多选模式下点击已选项取消选择也会触发 `select`，携带被切换的值；通过标签移除按钮删除已选项只触发 `update:modelValue`。

## 无障碍

- 输入框由 Reka Combobox 提供 `role="combobox"` 与 `aria-autocomplete`，并通过 `aria-expanded` / `aria-controls` 关联面板。
- 无可见标签时用 `label` 提供可访问名；`id` 落在内层输入框上，便于外部 `<label for>` 关联。
- `required` 为真时输入框输出 `aria-required="true"`，并在提供 `name` 时作用于隐藏表单控件触发原生校验；开启 `allowEmptyValue` 后表单值由隐藏 `input` 提交，原生 `required` 不再生效（开发期提示），请在提交前自行校验。
- 空态与展开触发器分别使用本地化文案（`autoComplete.empty` / `autoComplete.open`），可通过 `emptyLabel` / `openLabel` 覆盖。
- 禁用建议项输出 `data-disabled`，不可被选中。

## 尺寸

通过 `size` 切换尺寸（`sm` / `md` / `lg`，默认 `md`）。

触摸设备上可在祖先元素设置 `data-density="touch"`，统一放大该子树内的控件高度、字号与内容型宽度上限；密度轴与 `size` 档位正交，详见[触摸密度轴](../guide/mobile.md#触摸密度轴与尺寸覆盖)。

## 样式定制

样式基于 CSS variables，保持低特异性便于覆盖：

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-auto-complete-max-width` | `--caomei-select-max-width` | 字段最大宽度 |
| `--caomei-select-max-width` | `20rem` | 选择类控件的默认宽度上限 |
| `--caomei-auto-complete-item-highlighted-bg` | 文本色 8% 混合 | 选项悬停 / 键盘高亮背景 |
| `--caomei-auto-complete-item-selected-bg` | `primary` 10% 混合 | 已选项背景 |
| `--caomei-auto-complete-item-selected-color` | `--caomei-color-primary-text` | 已选项文字色 |
| `--caomei-auto-complete-item-selected-highlighted-bg` | `primary` 16% 混合 | 已选项悬停 / 键盘高亮背景 |

```css
.caomei-auto-complete {
    --caomei-auto-complete-max-width: 28rem;
}
```

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `suggestions` | `options`（`string` 或 `{ label, value, disabled }`；**字段名固定**，不提供 `optionLabel` / `optionValue`） |
| `optionDisabled` | 选项对象的 `disabled` 字段 |
| `dropdown` / `multiple` | 同名 |
| `showClear` | `clearable`（清除后模型置空并抛 `clear` 事件） |
| `delay` | `debounce`（输入停顿该毫秒数后才触发 `complete` 事件；本地过滤本身即时进行，可用 `ignoreFilter` 关闭） |
| `minLength` | `ignoreFilter`：本库默认在输入时本地过滤，传 `ignoreFilter` 由使用方自行处理过滤 |
| `required` | `required`（输入框 `aria-required`；提供 `name` 时作用于隐藏表单控件） |
| `inputId` | `id`；`aria-label` → `label` |
| `size`（`small` / `large`） | `size`（`sm` / `lg`） |
| 无 | `loading`、`emptyLabel`、`bodyLock` 为本库新增 |

**未实现 / 未暴露**：`forceSelection`——本库**允许自由文本**（回车 / 失焦提交输入值），需要「值必须来自选项列表」时请自行校验（评估见 [Backlog](../plan/backlog.md)）；`optionGroupLabel` / `optionGroupChildren` 选项分组、`completeOnFocus`、`typeahead`、`scrollHeight`、`dataKey`、`variant`（`outlined` / `filled`）、`appendTo` 与面板样式 / 类名透传。

**事件**：`complete`（查询词）与 `select`（选中值）对应 PrimeVue 的同名事件；另有 `focus` / `blur` / `clear`。

**已知差异（有意）**：`forceSelection` 未实现——本库**允许自由文本**（回车 / 失焦提交输入值），需要「值必须来自选项列表」时请使用方自行校验（评估见 [Backlog](../plan/backlog.md)）。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)。

## 移动端适配

- 320 / 390 / 768 三档面板宽取 `max(触发器宽, 内容宽)` 且不超过可用宽，长选项省略号截断；768 档面板 `min-width` 与触发器对齐（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 面板宽度由 popper 可用宽驱动收敛，始终落在视口内，窄屏无需额外容器约束。
- 控件最小高度取 `--caomei-auto-complete-min-height`（回退 `--caomei-control-height-md`）、字号取 `--caomei-font-size-md`，`data-density="touch"` 下控件盒与字号一并放大；清除按钮以不可见扩展维持 ≥24×24 命中区（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。

<ComponentApi name="auto-complete" />
