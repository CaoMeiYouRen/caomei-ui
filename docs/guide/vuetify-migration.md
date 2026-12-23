# 从 Vuetify 迁移

本页给出 Vuetify 4 项目迁移到 `caomei-ui` 的路径与主要差异。**逐组件映射的唯一事实源**仍是[设计规范 §7](../design/design-spec.md)；本页只列迁移前必须知道的约束与常见组件对应关系，详细接口以各组件页为准。

## 迁移前置

- 运行环境要求 Node `^22.13.0 || >=24`（`package.json` `engines`），先升级 Node 再切换依赖。
- 图标来自 `@lucide/vue`，需要在消费方直接声明该依赖；Vuetify 的 `@mdi/font` 与 `mdi-*` 类不会自动转换。
- 暗色 / 主题预设与 `data-theme` 挂载规则见[主题定制](./theming.md)与[主题与样式设计](../design/theming.md)；自定义品牌色后的对比度由使用方负责。
- 本库**不提供 Tailwind / UnoCSS 工具类**，也不提供 Vuetify 的 `d-flex` / `ma-*` / `text-*` 等 utility class；请用项目自己的 CSS 或布局组件（`Row` / `Col` 等）替代。

## 栅格与布局

| Vuetify | caomei-ui |
| --- | --- |
| `v-row` / `v-col`（12 栏） | [`CaomeiRow` / `CaomeiCol`](../components/row.md)（**24 栏**） |
| `cols` / `sm` / `md` / `lg` | `span` / `sm` / `md` / `lg`（断点为视口宽度上限 640 / 768 / 1024px，窄档覆盖宽档） |
| `v-container` / `v-spacer` / `v-layout` | 本库不提供对应布局壳组件，使用项目自身布局 CSS（`Container` / `Spacer` / `AppShell` 需自建） |
| `v-row` 的 `dense` / `gap` | `CaomeiRow` 的 `gutter`（单位 px，支持 `[横向, 纵向]`） |

> 12 栏栅格迁移时通常需要把 `span` 数值换算为 24 栏（例如 `cols="6"` → `span="12"`）；`gutter` 不参与收缩，窄屏请按断点减小。

## 组件对应（常见）

| Vuetify | caomei-ui | 备注 |
| --- | --- | --- |
| `v-btn` | [`CaomeiButton`](../components/button.md) | `variant` / `color` → `variant` / `tone`；`icon` 优先用插槽 |
| `v-icon` / `mdi-*` | [`CaomeiIcon`](../components/icons.md) + `@lucide/vue` | 无字体图标类名 |
| `v-card` | [`CaomeiCard`](../components/card.md) | 表面与圆角用 token 覆盖 |
| `v-alert` | [`CaomeiAlert`](../components/alert.md) / [`CaomeiMessage`](../components/message.md) | 两者均为内联提示；常驻静态提示用 Alert（默认不进 live region），需要 `role=status`/`alert` 播报用 Message；均支持 `closable` |
| `v-chip` | [`CaomeiTag`](../components/tag.md) | `color` → `tone` |
| `v-text-field` | [`CaomeiInput`](../components/input.md) / [`CaomeiInputNumber`](../components/input-number.md) | Input 的 `prepend` / `append` → `#prefix` / `#suffix` 插槽（InputNumber 不支持前后缀插槽）；校验态用 `invalid` |
| `v-textarea` | [`CaomeiTextarea`](../components/textarea.md) | 原生 `maxlength` 可透传，无内建 `counter` 文案 |
| `v-select` | [`CaomeiSelect`](../components/select.md) | `required` 自 1.9.0 起可用（1.8.0 需提交前校验）；`null` 选项请改用 `''` + `allowEmptyValue`（见下） |
| `v-autocomplete` | [`CaomeiAutoComplete`](../components/auto-complete.md) / [`CaomeiCombobox`](../components/combobox.md) | 允许自由文本用 AutoComplete；仅允许选项值用 Combobox |
| `v-switch` | [`CaomeiSwitch`](../components/switch.md) | `inset` 等外观差异按 token 调整 |
| `v-checkbox` / `v-checkbox-group` / `v-radio-group` | [`CaomeiCheckbox`](../components/checkbox.md) / [`CaomeiCheckboxGroup`](../components/checkbox-group.md) / [`CaomeiRadioGroup`](../components/radio-group.md) | 组型控件用 `required` prop + `aria-labelledby` |
| `v-form` + `rules` | [`CaomeiForm`](../components/form.md) + `validate` 函数（可与 Zod 组合） | 本库**不提供 rules DSL**；`required` 仅渲染星号，需显式绑定到控件 |
| `v-dialog` | [`CaomeiDialog`](../components/dialog.md) | `v-model:visible` → `v-model:open`；自动分层；`maximizable` 自 1.9.0 起可用（1.8.0 用全屏 CSS 配方） |
| `v-menu` | [`CaomeiDropdownMenu`](../components/dropdown-menu.md) | 声明式触发器，不再 `ref.toggle()` |
| `v-snackbar` | [`CaomeiToast`](../components/toast.md) | 根部放 `CaomeiToastProvider`，用 `useToast()` 命令式调用 |
| `v-data-table` | [`CaomeiDataTable`](../components/data-table.md) | 没有 `v-data-table` 的 `headers` / `items` 命名与 `<Column>` 子组件；用 `columns` 与 `#cell-{key}` |
| `v-pagination` | [`CaomeiPaginator`](../components/paginator.md) | 1 基页码；`first` 与 `page` 需换算 |
| `v-progress-circular` | [`CaomeiProgressSpinner`](../components/progress-spinner.md) | `size` 支持有限档位，更多尺寸用 CSS 变量覆盖 |
| `v-expansion-panels` | [`CaomeiCollapsible`](../components/collapsible.md) / [`CaomeiAccordion`](../components/accordion.md) | 单项折叠用 Collapsible，多项互斥用 Accordion |
| `v-tabs` | [`CaomeiTabs`](../components/tabs.md) | `v-model` 绑定选中值 |

## 常见陷阱

- **Select 的「全部 / 未分类」**：Vuetify `v-select` 可以用 `null` 作为选项值；`caomei-ui` 把 `null` 保留给「未选择」，不会渲染 `value: null` 的选项。请用 `''` 作为哨兵并开启 `allowEmptyValue`，在请求参数边界把 `''` 转回 `null`：

```vue
<CaomeiSelect
    v-model="filterFeedId"
    :options="[{ id: '', title: '全部订阅源' }, ...feeds]"
    option-label="title"
    option-value="id"
    allow-empty-value
/>
```

- **必填与原生校验**：`CaomeiSelect` / `CaomeiAutoComplete` 的 `required` 会输出 `aria-required` 并在提供 `name` 时触发原生校验；`allowEmptyValue` 开启后表单值由隐藏 `input` 提交，原生 `required` 不生效，需在提交前自行校验。
- **图标与视觉基线**：MDI 图标换成 Lucide 后图标形状与默认尺寸会变，依赖像素断言的视觉基线需重采。
- **主题与暗色**：覆盖 token 优先写在 `html:root` / `html:root.dark`（或与预设同元素），不要把覆盖规则放进 `@layer`；详见[下游样式覆盖指引](./overriding-styles.md)。
- **宽度上限**：Select / MultiSelect / AutoComplete 默认 `20rem` 上限；需要撑满列时在字段外层覆盖 `--caomei-select-max-width: none`（1.9.0 起可直接带动 MultiSelect；1.8.0 需同时覆盖 `--caomei-multi-select-max-width`，见 [PrimeVue 迁移说明](./primevue-migration.md)）。
- **暗色 / 密度 / i18n**：按需启用；`data-density="touch"` 控制触控密度，主题预设与暗色必须挂在同一元素（见[主题与样式设计](../design/theming.md)）。

> 逐组件差异请以各组件页的「从 PrimeVue 迁移 / 无障碍 / 移动端」与[设计规范 §7](../design/design-spec.md)为准；本页不重复完整 API 表。
