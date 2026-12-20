# Select 选择器

选择器用于从一组选项中选择单个值，基于 Reka UI Select 封装。

## 基础用法

通过 `v-model` 双向绑定选中值，`options` 传入选项列表。

<demo
    vue="../examples/select/basic.vue"
    ssg="true"
/>

## 对象选项

`options` 可传入任意对象，通过 `optionLabel` / `optionValue` 指定显示文本与值的字段名（也可传入取值函数）；值支持字符串与数字。

<demo
    vue="../examples/select/object-options.vue"
    ssg="true"
/>

> 可搜索单选（PrimeVue `Select filter`）请改用 [`CaomeiAutoComplete`](./auto-complete.md)：Reka Select 的面板固定 `role="listbox"`，面板内搜索框会违反 `aria-required-children`，故不在 Select 上提供 `filter`。
>
> 字段解析：`optionLabel` / `optionValue` 字符串形态支持 `a.b` 点号嵌套路径；`optionValue` 解析结果不是字符串 / 数字（如 `null`、布尔、字段缺省）时该选项**不渲染**，`optionLabel` 解析不到文本时该项文本为空、触发器回退显示 `placeholder`。解析为 `null` / `undefined` 的选项在开发期会通过 `console.warn` 提示（`NODE_ENV === 'production'` 时静默；浏览器产物在未定义 `globalThis.process` 时仍会输出）；解析结果与渲染不变。
>
> 选项值默认不能为空字符串：模型侧的 `''` 表示「未选中」，因此 `value` 为空串的选项默认按契约外值处理——该选项**不渲染**，并在开发期通过 `console.warn` 提示（带选项序号；`NODE_ENV === 'production'` 时静默，浏览器产物未定义 `globalThis.process` 时同前，仍会输出）。需要把空串作为**真实选项值**（例如「全部」= `''`）时，开启 `allowEmptyValue`：空串项正常渲染与选中、模型原样回写 `''`；「未选择」仍是 `null`，清除按钮也写 `null`。
>
> ```vue
> <CaomeiSelect v-model="status" :options="statusOptions" allow-empty-value />
> ```
>
> 开启后内部会保留一个字符串来承载空串（值不对外暴露、也不写入模型与表单）；普通选项的值恰好等于该保留字符串时会被丢弃并告警（生产环境静默丢弃，无告警）。不需要空串选项时保持默认关闭即可。

## 清除

`showClear` 在**有选中值**时显示清除按钮，点击后模型置为 `null` 并把焦点交回触发器；可访问名默认取当前语言的「清除」，可用 `clearLabel` 覆盖。

<demo
    vue="../examples/select/clear.vue"
    ssg="true"
/>

## 自定义选项

`#option` 插槽用于自定义面板选项内容，收到 `option`（**原始**选项对象）与 `selected`（是否为当前选中项）；未提供时回退渲染映射后的显示文本。

插槽内容按**单行**渲染并带省略号截断（面板宽度在窄屏收敛为可用宽度，见[响应式设计 §3](../design/responsive.md) 矩阵 #4），因此多行 / 富文本选项请自行控制截断。

<demo
    vue="../examples/select/option-slot.vue"
    ssg="true"
 />

## 自定义触发器显示

`#value` 插槽用于自定义触发器显示内容，作用域为 `{ option, label, selected }`，其中：

- `option`：当前选中的**原始**选项对象（未选中时为 `undefined`）
- `label`：当前选中的显示文本（未选中时为 `undefined`）
- `selected`：是否有选中值（`boolean`）

未提供 `#value` 插槽时，触发器回退显示映射后的显示文本（同 `selectedLabel`）或 `placeholder`。

> `#value` 仅影响触发器显示，**不影响面板选项渲染**（面板仍使用 `#option` 插槽）。

<demo
    vue="../examples/select/value-slot.vue"
    ssg="true"
 />

## 尺寸

通过 `size` 切换尺寸，支持 `sm` / `md` / `lg`。

<demo
    vue="../examples/select/sizes.vue"
    ssg="true"
/>

触摸设备上可在祖先元素设置 `data-density="touch"`，统一放大该子树内的控件高度、字号与内容型宽度上限；密度轴与 `size` 档位正交，详见[触摸密度轴](../guide/mobile.md#触摸密度轴与尺寸覆盖)。

## 状态

`disabled` 禁用、`invalid` 标记校验失败；选项级 `disabled` 可禁用单个选项。

<demo
    vue="../examples/select/states.vue"
    ssg="true"
/>

## 必填

`required` 开启必填语义：触发器输出 `aria-required="true"`（缺省时 Reka 输出 `aria-required="false"`），并在提供 `name` 时作用于隐藏原生 `select`，触发浏览器原生表单校验。配合 `FormItem` 时，直接把插槽作用域的 `required` 与 `aria-*` 绑定到本组件即可。

开启 `allowEmptyValue` 且同时提供 `required` 与 `name` 时，表单值改由隐藏 `input` 提交，原生 `required` 校验不再生效（开发期会有提示），请在提交前自行校验。

## 无障碍

- 基于 Reka UI 的原生 ARIA 语义，支持键盘导航（方向键 / Enter / Esc / 首字母跳转）。
- `label` 用于无可见标签时提供可访问名，映射为 `aria-label`。
- `required` 为真时触发器输出 `aria-required="true"`；`invalid` 时输出 `aria-invalid="true"`。
- `#option` 自定义内容请保留可读文本：Reka 以选项文本快照支撑首字母跳转，仅渲染图标会使该跳转退化（触发器显示文本始终取自 `optionLabel`，不受插槽内容影响）。
- `#value` 自定义内容请包含可读文本：若返回空 / 仅图标，需确保触发器仍有可读的 `aria-label`（组件内已在有 `label` prop 时自动回填）。

## 事件与暴露

除 `update:modelValue` 外无额外事件；选项列表通过 `options` 受控传入。

> 受控行为：当 `modelValue` 不在 `options` 中时，触发器回退显示 `placeholder`，但模型值仍保持受控、不会被自动清空；如需同步清理，请在使用方监听 `options` 变化后重置。

> 宽度：默认 `width: 100%`，并由 `--caomei-select-max-width` 设可覆盖的 `max-width`（详见[主题与样式设计 §4.1](../design/theming.md)）；撑满所在列可在字段外层 `.caomei-select__field` 或其祖先上把该变量覆盖为 `none`（直接写在内层触发器 `.caomei-select` 上不生效）。清除按钮宽度由 `--caomei-select-clear-width`（默认 `1.25rem`，同样覆盖在字段外层或其祖先）控制。
>
> `class` 与 `style` 落点：组件 `inheritAttrs: false`，`class` / `style` 落在**字段外层** `.caomei-select__field`（限宽元素），`id` prop 与其余 `data-*` / `aria-*` 透传属性落在触发器 `.caomei-field.caomei-select`。因此自定义类可直接命中字段外层；但覆盖 `max-width` 请用 token（`style="--caomei-select-max-width: none"` 或祖先变量），单类选择器会因 scoped 规则的特异性不足而失效。此前 `class` / `style` 落在触发器，本版改到字段外层；若下游曾用组件类定制触发器外观（边框 / 背景 / padding），请改用祖先 `:deep(.caomei-select)` 或组件 token。
>
> 滚动：展开时默认不锁定页面滚动（`bodyLock` 默认 `false`），避免滚动条消失引起布局跳动；移动端因此可能出现背景可滚动，如需锁定可传入 `body-lock`。

## 样式定制

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-select-bg` / `--caomei-select-bg-hover` / `--caomei-select-bg-active` | 字段背景 / 文本色 4% 混合 / 文本色 8% 混合 | 触发器默认 / hover / active 背景 |
| `--caomei-select-border` / `--caomei-select-border-hover` / `--caomei-select-border-active` | 控件边界色 / 文本色 16% 混合 / 文本色 24% 混合 | 触发器默认 / hover / active 边框 |
| `--caomei-select-radius` | `--caomei-radius-md` | 触发器圆角 |
| `--caomei-select-gap` | `--caomei-space-1` | 触发器内图标与文本间距 |
| `--caomei-select-padding-end` | 字段外壳横向内边距 | 触发器右侧内边距（为图标 / 清除按钮预留） |
| `--caomei-select-disabled-bg` | `--caomei-color-bg-elevated` | 禁用态背景 |
| `--caomei-select-item-highlighted-bg` | 文本色 8% 混合 | 选项悬停 / 键盘高亮背景 |
| `--caomei-select-item-selected-bg` | `primary` 10% 混合 | 已选项背景 |
| `--caomei-select-item-selected-color` | `--caomei-color-primary-text` | 已选项文字色 |
| `--caomei-select-item-selected-highlighted-bg` | `primary` 16% 混合 | 已选项悬停 / 键盘高亮背景 |

## 从 PrimeVue 迁移

| PrimeVue | 本组件 |
| --- | --- |
| `options` | 同名 |
| `option-label` / `option-value` | `optionLabel` / `optionValue`（字段名或取值函数，支持 `a.b` 点号路径；解析结果非 `string` / `number` 的选项不渲染） |
| `optionDisabled` | 选项对象的 `disabled` 字段 |
| `showClear` | `showClear`（清除后模型置 `null`、焦点交回触发器） |
| `required` | `required`（触发器 `aria-required`；提供 `name` 时作用于隐藏原生 `select`） |
| `fluid` | 删除：默认带 `20rem` 上限；需要真正全宽时把 `--caomei-select-max-width` 覆盖为 `none`（可用组件的内联 `style`，落字段外层） |
| `inputId` | `id`；`aria-label` → `label` |
| `size`（`small` / `large`） | `size`（`sm` / `lg`） |
| 无 | `#option` 插槽（收原始选项对象与选中态）为本库新增 |
| 无 | `#value` 插槽（触发器自定义显示，作用域 `{ option, label, selected }`）为本库新增 |

**可搜索单选**：PrimeVue 的 `filter` **未实现**——Reka Select 把 `role="listbox"` 固定在面板元素上，面板内搜索框会使其成为 listbox 的 owned child、违反 WAI-ARIA `aria-required-children`；需要「可搜索单选」时改用 `CaomeiAutoComplete`（**允许自由文本**，与 PrimeVue「值须来自选项」有差异，见 [AutoComplete 页](./auto-complete.md) 与 [Backlog](../plan/backlog.md)）。

**面板高度**：选项视口上限取 `min(15rem, popper 可用高)`，超出时在面板内滚动（约 9 项以上）；需要更高列表时覆盖 `.caomei-select__viewport` 的 `max-height`。`scrollHeight` 仍不提供（高度由面板自适应 + 上限决定）。

**未实现**：`filter` / `filterPlaceholder` / `filterMatchMode` / `filterFields`、`editable`、`optionGroupLabel` / `optionGroupChildren`、`scrollHeight` / `dataKey`、`variant`（`outlined` / `filled`）、`labelId` / `labelStyle` / `labelClass`、`appendTo` 与面板样式 / 类名透传。

> 迁移流程与通用陷阱见[从 PrimeVue 迁移](../guide/primevue-migration.md)；Select 的迁移差异见本节。

## 移动端适配

- 320 / 390 / 768：面板宽取 `max(触发器宽, 内容宽)` 且不超过可用宽，768 档 `min-width` 与触发器对齐，长选项省略号截断（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）。
- 字段默认 `width: 100%` 并带 `--caomei-select-max-width` 上限，窄屏可在字段外层覆盖为 `none`；清除按钮命中区经 `caomei-hit-target` 维持 ≥24×24（P0 已交付）。
- 展开默认不锁页面滚动（`bodyLock` 默认 `false`），移动端背景仍可滚动，需要锁定时传 `body-lock`；`data-density="touch"` 下控件高度与字号放大（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。

<ComponentApi name="select" />
