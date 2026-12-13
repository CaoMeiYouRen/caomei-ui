# Paginator 分页

分页用于在数据分片间切换，基于 Reka UI Pagination 封装。

## 基础用法

通过 `v-model:page` 双向绑定当前页，`total` 与 `itemsPerPage` 决定总页数（缺省每页 10 条）。

<demo
    vue="../examples/paginator/basic.vue"
    ssg="true"
/>

## 首尾与省略

`showEdges` 显示首页 / 末页按钮，`siblingCount` 控制当前页两侧显示的页码数量；页数较多时自动以省略号收起。

<demo
    vue="../examples/paginator/edges.vue"
    ssg="true"
/>

## 状态

`total` 为 0 时仅显示第 1 页并禁用翻页；`disabled` 禁用全部控件。

<demo
    vue="../examples/paginator/states.vue"
    ssg="true"
/>

## 每页条数

提供 `rowsPerPageOptions` 后，分页器末尾渲染每页条数选择器；切换时抛出 `update:itemsPerPage`，并**保留当前首行偏移** `(page - 1) * itemsPerPage`、按新每页条数重新推导页码（对齐 PrimeVue 的 `first` 语义）——偏移不足一页时回到第 1 页。选择器可访问名默认取当前语言的「每页条数」，可用 `rowsPerPageLabel` 覆盖。每页条数与页码随注入语言做数字格式化（如 `1,000`）。

<demo
    vue="../examples/paginator/rows-per-page.vue"
    ssg="true"
/>

> 未提供 `rowsPerPageOptions` 时不渲染选择器，行为与既有版本一致；`itemsPerPage` 仍为受控 prop，配合 `v-model:items-per-page` 使用时由父级接收新值。

## 区间文案

默认按当前语言显示「x 到 y 共 n 条」；总数为 0 时不渲染。数字跟随当前语言的千分位格式，文本可用 locale 的 `pagination.range` 覆盖；使用 `#report` 插槽时内置区间让位，由插槽承担。

## 报表插槽

`#report` 插槽渲染在页码列表之前，作用域为 `{ page, pages, total }`（1 基页码 / 总页数 / 总条数；`total = 0` 时 `pages` 为 1）。需要「第 x 到 y 条，共 z 条」时，可在插槽内按 `page` 与 `itemsPerPage` 计算首行 / 末行（首行 `(page - 1) * itemsPerPage + 1`、末行 `min(page * itemsPerPage, total)`），对应 PrimeVue 的 `currentPageReportTemplate`；更复杂的模板可继续由父级完全自渲染。页码越界时请对首行与末行同时做下限兜底。

<demo
    vue="../examples/paginator/report.vue"
    ssg="true"
/>

## 无障碍

- 根节点为 `<nav>`，可访问名优先级为 `label` > 透传 `aria-label` > 当前语言分页文案（默认中文「分页」）；未提供 `label`（或传空串）时透传值生效；同一页面存在多个分页器时建议分别命名，便于 landmark 导航区分。
- 页码与翻页按钮均为原生 `<button>`；当前页输出 `aria-current="page"`，省略号标记为 `aria-hidden`。
- 页码与翻页按钮具备内建可访问名（默认取当前语言文案），可通过 `pageLabel` / `firstLabel` / `previousLabel` / `nextLabel` / `lastLabel` 覆盖；`pageLabel` 中的 `{page}` 会替换为页码。
- 首页 / 末页按钮在第一页 / 末页时自动禁用，翻页按钮在边界同样禁用。
- 每页条数选择器默认可访问名为「每页条数」，可用 `rowsPerPageLabel` 覆盖；其选项为各档位数值。
- 控件在窄屏自动换行，避免水平溢出。

## 样式定制

样式基于 CSS variables，保持低特异性便于覆盖：

| 变量 | 默认 | 说明 |
|------|------|------|
| `--caomei-paginator-gap` | `4px` | 控件间距 |
| `--caomei-paginator-control-size` | `32px` | 控件最小宽度与高度 |
| `--caomei-paginator-radius` | `--caomei-radius-sm` | 控件圆角 |
| `--caomei-paginator-bg` | `--caomei-color-bg` | 控件背景色 |
| `--caomei-paginator-border` | `--caomei-color-control-border` | 控件描边色 |
| `--caomei-paginator-color` | `--caomei-color-text` | 控件文字色 |
| `--caomei-paginator-active-bg` | `--caomei-color-primary` | 当前页背景与描边色 |
| `--caomei-paginator-active-color` | `--caomei-color-primary-foreground` | 当前页文字色 |
| `--caomei-paginator-rows-width` | `5rem` | 每页条数选择器宽度（仅提供 `rowsPerPageOptions` 时生效） |

> 每页条数选择器的高度固定跟随 `--caomei-paginator-control-size`（默认 32px），默认与 `data-density="touch"` 下均与页码控件等高；字号仍沿用 `size="sm"`，宽度可由 `--caomei-paginator-rows-width` 覆盖。

```css
.caomei-paginator {
    --caomei-paginator-active-bg: #16a34a;
    --caomei-paginator-control-size: 36px;
}
```

### 根节点样式钩子

根节点是 `<nav class="caomei-paginator">`，宿主传入的 `class` / `style` / `id` / `data-*` 与其余属性全部落在该节点。根基类只声明 `display` / `flex-wrap` / `align-items` / `gap` 四个结构属性，因此对背景、边框、内边距等根未声明的属性，宿主类直接生效，**不需要 `!important`**。

- 间距用 `--caomei-paginator-gap` 覆盖；其余可覆盖项见上表。
- 需要改变根 `display` / 换行 / 对齐时，由外层容器承担，不把选择器特异性堆到根上。
- 从 PrimeVue 迁移时沿用的 `background` / `border` / `padding` 上的 `!important` 可以去掉。

## 从 PrimeVue 迁移

| PrimeVue | caomei-ui |
| --- | --- |
| `v-model:first`（0 基偏移） | `v-model:page`（1 基页码） |
| `:rows` | `:items-per-page` |
| `:total-records` | `:total` |
| `@page="({ page, rows, first }) => ..."` | 监听 `update:page` / `update:itemsPerPage`；需要偏移时按 `(page - 1) * itemsPerPage` 换算 |
| `:rows-per-page-options` | `rowsPerPageOptions`（切换时监听 `update:itemsPerPage`） |
| `template`（含 `CurrentPageReport`） | `#report` 插槽（作用域 `page` / `pages` / `total`，见「报表插槽」示例）；更复杂的 `template` 内容仍由父级自渲染 |

> 迁移流程与通用差异见[从 PrimeVue 迁移](../guide/primevue-migration.md)；本组件的逐条映射见[设计规范 §7](../design/design-spec.md) 与本节。

## 移动端适配

- 320 / 390 档控件自动换行，768 档单行（逐档读数见[移动端就绪矩阵](../guide/mobile-readiness.md)）；页码控件最小宽度取 `--caomei-paginator-control-size`（默认 32px），换行后不压缩到不可点。
- 「每页条数」选择器外层宽度取 `--caomei-paginator-rows-width`（默认 5rem），高度恒为 `--caomei-paginator-control-size`（32px，与页码控件等高）；`data-density="touch"` 下只放大字号（见[移动端指南](../guide/mobile.md#触摸密度轴与尺寸覆盖)）。
- 换行由 `flex-wrap: wrap` 承担，窄屏不产生横向滚动。

<ComponentApi name="paginator" />
