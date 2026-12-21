# DataTable

A table displays structured data; it is custom-rendered on top of the headless `@tanstack/vue-table`, with minimal table styles and an empty state by default.

## Basic usage

Pass row data via `data` and column definitions via `columns`; `key` also serves as the default value field, and `rowKey` is used for a stable row identity.

<demo
    vue="../examples/data-table/basic.vue"
    ssg="true"
/>

## Column definition

Common `DataTableColumn` fields:

| Field | Type | Description |
|------|------|------|
| `key` | `string` | Unique column id, also the default value field |
| `header` | `string` | Header text; falls back to `key` |
| `accessor` | `string \| (row) => unknown` | Value field name (dot-path nesting supported) or function |
| `cell` | `(context) => VNodeChild` | Custom cell content; `context` contains `row` / `value` / `index`; overridden by a same-named column slot when present |
| `width` | `string` | Column width, e.g. `120px` / `20%`; percentages do not drive truncation or tooltips — see "Truncation and tooltip" |
| `minWidth` | `string \| number` | Minimum column width (a number means `px`), applied to header and cells and counted in the frozen-column offsets (only `px` values affect the offset math; other forms only widen the rendered column) |
| `align` | `'left' \| 'center' \| 'right'` | Horizontal alignment, defaults to `left` |
| `sortable` | `boolean` | Whether the column is sortable (header renders a sort button) |
| `sortFn` | `'alphanumeric' \| 'text' \| 'basic'` | Sort function, defaults to `alphanumeric` |
| `headerClass` / `bodyClass` | `string` | Custom class for header / body cells |
| `headerStyle` / `bodyStyle` | `CSSProperties` | Custom style for header / body cells |
| `frozen` | `'left' \| 'right'` | Frozen column (sticks to the edge when scrolling horizontally) |
| `expander` | `boolean` | Marks the row-expander column: its cells render the expand / collapse toggle and its header is left blank (an `#expansion` slot is required) |

<demo
    vue="../examples/data-table/custom-cell.vue"
    ssg="true"
/>

## Column slots

Besides the `cell` function in a column definition, you can customize cells and headers with **scoped slots named after the column key**; slots take precedence over `cell`, and columns without a slot keep their previous behavior.

| Slot | Scope | Description |
|------|-------|-------------|
| `#cell-{key}` | `{ row, value, index, column }` | Cell content of that column |
| `#header-{key}` | `{ column }` | Header content of that column; for sortable columns it renders inside the sort button, keeping sort interaction |

<demo
    vue="../examples/data-table/column-slots.vue"
    ssg="true"
/>

> `{key}` is the column's `key` (e.g. `key: 'status'` maps to `#cell-status`); `column` is the full column definition, useful for rendering per column config. Slot names are matched as plain strings and are **not key-checked** — a mistyped `key` does not error, it silently falls back to the default value.
>
> `index` in the scope is the **source-data row index** (same as the `cell` function context) and does not follow the displayed order after sorting; if you need a display row number, compute it from the current render order instead of using `index` directly.
>
> For sortable columns the `#header-{key}` slot renders inside the sort `<button>`, so **avoid placing buttons or links** in it (nested interactive controls break keyboard semantics).

## Sorting

Click the header of a `sortable` column to sort (ascending first; set `sortDescFirst` to sort descending first). Pass `sortField` + `sortOrder` for **controlled sorting** and listen to the `sort` event; writing the new value back syncs your data, while the component has already updated its display optimistically. Adding or removing `sortField` at runtime switches between controlled and component-managed modes; when uncontrolled the `sort` event is still emitted for observation.

For server-side sorting pass `manualSorting`: the component no longer reorders `data` locally — clicking a header only updates the sort state and emits `sort` (plus `update:multiSortMeta` in multi-column mode), and the caller fetches rows with the new sort and passes the already-sorted `data` back. It is independent of `lazy` (server-side pagination): `lazy` only covers pagination, so server-side sorting needs `manualSorting` explicitly.

Sort keys cycle through "asc → desc → removed": a third click on a sorted column removes the sorting (the `sort` payload then carries an empty `sortOrder`). Controlled sorting follows the same cycle: the third click emits an empty sort, and the header returns to unsorted when the parent does not write back. To force a reset from the parent, write an empty sort back first and then the target sort; a same-value write-back is a no-op. Controlled sorting updates optimistically: the header state changes on click (and, without `manualSorting`, the rows reorder too), and it syncs with the parent once the `sort` event is written back; `selection` and pagination still follow the parent props.

<demo
    vue="../examples/data-table/sorting.vue"
    ssg="true"
/>

### Multi-column sorting

Set `sortMode="multiple"` for multi-column sorting and bind the sort keys (in priority order) with `v-model:multiSortMeta` (`DataTableSortMeta[]`).

- **Hold Cmd / Ctrl while clicking a header** to append that column as the next sort key (a column already in the list has its direction flipped instead, leaving the other keys untouched); clicking **without** the modifier collapses the sorting to that column alone (matching PrimeVue).
- `order` is `1` (ascending) / `-1` (descending); entries with `order: 0` are ignored. The first direction of a new key comes from `sortDescFirst` (default `false`, ascending).
- Sorted headers show their priority number; with several columns sorted, each header carries its own `aria-sort`.
- Providing `multiSortMeta` enables the **controlled mode**: a click updates the display optimistically and emits `update:multiSortMeta`, staying in sync after the parent writes back; removing it falls back to component-managed state. Both modes emit `update:multiSortMeta`.
- In multi-column mode the `sort` payload additionally carries `multiSortMeta` (the full sort keys), while `sortField` / `sortOrder` still reflect the first key.
- `sortMode` must be set at mount; `sortMode="multiple"` is mutually exclusive with the single-column path.

<demo
    vue="../examples/data-table/sorting-multiple.vue"
    ssg="true"
/>

## Row grouping

With `rowGroupMode="subheader"` and `groupRowsBy`, rows sharing the same group key are **collapsed into contiguous runs** and a group header row is rendered before each run. `groupRowsBy` supports `a.b` dot-path nesting and resolves values the same way as a column's `accessor` **dot-path form** (a function `accessor` does not take part in grouping).

- Grouping is computed on the **current rendered row order** (the slice after sorting and pagination): equal values split across pages each get their own group header row.
- When a column with the same `key` exists, its data cells become **blank placeholder cells** (the group value is not repeated) while the header cell is kept; the placeholder keeps the column width so the remaining data columns stay aligned with the header.
- When `rowGroupMode` and `groupRowsBy` are not both provided, no grouping happens and rendering is identical to the previous behavior.

The `#groupheader` slot customizes the group header content; without it the group key value is rendered as a fallback (using default JS stringification).

| Slot | Scope | Description |
|------|-------|-------------|
| `#groupheader` | `{ data, index, groupValue }` | `data` is the group's first row, `index` is that row's index in the current rendered row order (0-based, unlike the source index of `#cell-{key}`), and `groupValue` is the group key value |

<demo
    vue="../examples/data-table/grouping.vue"
    ssg="true"
/>

> The group header row spans all data columns, so it **does not take part in frozen-column pinning**; evaluate this limitation when combining frozen columns with row grouping.
>
> With `striped` enabled as well, striping is computed on the `<tbody>` child order (`nth-child`), so both group header rows and **row expansion areas** consume an index and shift the data rows' stripe phase relative to the ungrouped case; expanding / collapsing groups or rows also changes the parity of the following rows, shifting the stripes again.
>
> **Intentional difference from PrimeVue**: in subheader mode PrimeVue does not render the group field's data cells at all, which shifts the whole data row one column left and misaligns it with the header ([primefaces/primevue#6496](https://github.com/primefaces/primevue/issues/6496)); this library renders a blank placeholder cell instead to keep the columns aligned, while the group value is still shown in the group header row.

### Expandable row groups

With `expandableRowGroups`, each group header row renders a built-in toggle button (a native `<button>` with a chevron, carrying `aria-expanded` and an accessible name, keyboard reachable) that collapses / expands that group's data rows.

- **By default (no `expandedRowGroups`) all groups start collapsed** (matching PrimeVue) — only the group header rows are rendered; pass an initial value with `v-model:expandedRowGroups` when groups should start open.
- Bind the expanded group-key set with `v-model:expandedRowGroups` (`string[]`); providing it enables the **controlled mode** (a click only emits `update:expandedRowGroups`, and the parent decides whether to accept), removing it falls back to component-managed state. The demo below omits it (component-managed), so all groups start collapsed; pass an initial value (e.g. `['Frontend']`) to open groups initially.
- Emits `rowgroupExpand` / `rowgroupCollapse` with the payload `{ originalEvent, data }`, where `data` is the group key.
- The group key is the group field value stringified (`null` / `undefined` normalize to an empty string); **non-contiguous groups with the same value share one group key**, so toggling affects them together, and different values that stringify identically (e.g. the number `1` and the string `'1'`) also share one key.
- Collapsing only affects rendering and does not change the paginator's total (the total comes from `data` / `totalRecords`).
- The toggle's accessible name defaults to the current locale's "Expand row group" / "Collapse row group" and can be overridden with `expandRowGroupLabel` / `collapseRowGroupLabel`.

<demo
    vue="../examples/data-table/grouping-expandable.vue"
    ssg="true"
/>

## Row expansion

Mark a column with `expander: true` and that column's body cells render an **expand / collapse toggle** (a native `<button>` with a chevron, carrying `aria-expanded`, `aria-controls` and an accessible name, keyboard reachable); the column's header is **always left blank** (even when `header` is provided, no header text / sort button / column slot is rendered; when several `expander` columns are declared only the first one takes effect). The expansion area comes from the `#expansion` slot and can hold arbitrary nested content (a sub-table, a detail list, ……).

- Bind the expanded row set with `v-model:expandedRows` (`string[]`, row keys with the same shape as `rowKey`); providing it enables the **controlled mode** (a click only emits `update:expandedRows`, and the parent decides whether to accept), removing it falls back to component-managed state (starting empty, i.e. all rows collapsed).
- Emits `rowExpand` / `rowCollapse` with the payload `{ originalEvent, data }`, where `data` is the row.
- The **`#expansion` slot is required** for visible expansion content; without it the expansion state and events still work (same as PrimeVue).
- The expansion row spans all data columns (including the selection and expander columns), so it **does not take part in frozen-column pinning**; give the expander column an explicit px `width`.
- **`rowKey` is required under `lazy`**: server-paginated `data` holds only the current page, and without it keys come from the **page-local index**, colliding with ids on other pages. When omitted, component-managed expansion resets whenever the `data` reference is replaced (without emitting `update:expandedRows`) and controlled `expandedRows` cannot identify rows stably across pages (a development warning is emitted). Outside `lazy`, **providing `rowKey` is recommended**: without it keys come from the row index and expansion drifts once `data` is replaced wholesale (a data refresh); sorting and client-side pagination only reorder row references and do not change the keys.

| Slot | Scope | Description |
|------|-------|-------------|
| `#expansion` | `{ data, index }` | `data` is the row, `index` is that row's index in the current rendered row order (0-based, same convention as `#groupheader`, unlike the source index of `#cell-{key}`) |

<demo
    vue="../examples/data-table/row-expansion.vue"
    ssg="true"
/>

> The toggle's accessible name defaults to the current locale's "Expand row" / "Collapse row" and can be overridden with `expandRowLabel` / `collapseRowLabel`.

## Row selection

When `selectionMode` is `multiple` or `single`, a selection column is rendered first; bind it with `v-model:selection` (an array for `multiple`, a single row or `null` for `single`). Set its width with `selectionColumnWidth` (a number means `px`, a string is used as a CSS length); it is equivalent to overriding `--caomei-data-table-selection-column-width` and defaults to `1%`. In `multiple` mode the header provides a select-all checkbox whose scope is set by `selectAllScope`:

- **`page` (default)**: applies to the **current page only**. With client-side pagination, moving between pages keeps selections made on other pages, and the header state (all / partial) reflects the current page only; without pagination it behaves like selecting the whole table. The default matches the existing behavior item by item.
- **`all`**: applies to **every row in the current `data`** (the whole table under client-side pagination). The header state is computed over the whole table; one click selects every data row, the next clears them all.
- **`lazy` (server-side pagination)**: unloaded pages are never inferred. The default `page` keeps the existing behavior (even controlled, it emits only the current page); only `selectAllScope="all"` still toggles just the current page but, with a controlled `selection`, emits the union of the current page and the rows kept from other pages and **never clears rows selected on unloaded pages** (duplicate rows with the same key are de-duplicated in favor of the current page object).
- A controlled `selection` wins: when provided, the header state comes from the controlled value and a click only emits `update:selection`, leaving the decision to the parent.

Under `lazy`, pass an explicit `rowKey` (the default page-local index cannot identify rows stably across pages). Adding or removing `selection` at runtime switches between controlled and component-managed modes; `selectionMode` and `selectAllScope` must be set at mount (switching later only affects subsequent interactions and does not recompute existing selections). The `update:selection` event is emitted even when uncontrolled.

> With `selectAllScope="all"` the default accessible name is still "Select current page", which no longer matches the action: override it via `selectAllLabel` (a development warning reminds you).

> Intentional difference from PrimeVue: its header select-all under client-side pagination covers the filtered whole table. This library keeps "current page" by default; pass `selectAllScope="all"` for whole-table semantics.

<demo
    vue="../examples/data-table/selection.vue"
    ssg="true"
/>

### Controlled selection remapping across refresh / pagination / filtering (recipe)

The default contract is unchanged: controlled `selection` matches the current `data` by **object identity** (`toRaw`); after a refresh or filter returns new object arrays, the parent must remap the selected keys to the new objects by `rowKey`, otherwise those rows appear unselected. This library adds no key-matching API — the recipe below does the remapping in the parent:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiDataTable } from 'caomei-ui'
import type { DataTableColumn } from 'caomei-ui'

interface Order {
    id: string
    name: string
}

const columns: DataTableColumn<Order>[] = [
    { key: 'name', header: 'Name' },
]

const rows = ref<Order[]>([])
const selection = ref<Order[]>([])
const selectedKeys = ref<string[]>([])

function onSelectionChange(next: Order[] | Order | null) {
    const nextRows = Array.isArray(next) ? next : next ? [next] : []
    selection.value = nextRows
    selectedKeys.value = nextRows.map((row) => row.id)
}

/** Call after a client-side whole-dataset refresh / filter returns new object arrays: remap by stable key, dropping removed rows */
function remapSelection(nextRows: Order[]) {
    const byId = new Map(nextRows.map((row) => [row.id, row]))
    const next = selectedKeys.value
        .map((id) => byId.get(id))
        .filter((row): row is Order => Boolean(row))
    selection.value = next
    selectedKeys.value = next.map((row) => row.id)
}
</script>

<template>
    <CaomeiDataTable
        :data="rows"
        :columns="columns"
        row-key="id"
        selection-mode="multiple"
        :selection="selection"
        @update:selection="onSelectionChange"
    />
</template>
```

- **Client-side pagination**: `data` is the full dataset and page changes keep object references; after a refresh / filter call `remapSelection(nextRows)` (`nextRows` must be the full dataset).
- **`lazy` (server-side pagination)**: `data` holds only the current page; controlled `selection` maps only current-page rows, and the default `update:selection` also contains only current-page rows (`selectAllScope="all"` is the exception: it emits the union of the current page and the kept rows from other pages, de-duplicating current-page objects against kept same-key objects by resolvable `rowKey`). **Do not** pass page-only `nextRows` straight to `remapSelection` (it would drop other pages' selected keys); first merge / keep the other pages' selected rows by `rowKey`, then replace same-key old objects with the current page's new objects.
- **Replace the reference on write-back**: `selection` and the other controlled arrays are shallowly reactive; replace the array reference on write-back instead of mutating it in place with `push` / `splice`.

## Header / footer slots

The table container exposes a `#header` spot above the table and a `#footer` spot below it, for a title, toolbar or summary; both sit inside the horizontal scroll container and span its visible width (they do not extend with the table content, so space can remain on the right after horizontal scrolling). When a slot is not provided its container is not rendered, so the DOM matches a table without slots.

<demo
    vue="../examples/data-table/header-footer.vue"
    ssg="true"
/>

## Density and selection column

There is no `size` prop; density is adjusted through tokens, and the selection column width and padding are configurable too. Set the overrides on the table container or any ancestor — no `.caomei-data-table__th` / `__td` selectors needed:

```css
.demo-compact {
    --caomei-data-table-cell-padding-block: 4px;
    --caomei-data-table-cell-padding-inline: 8px;
    --caomei-data-table-selection-column-width: 48px;
    --caomei-data-table-selection-cell-padding-inline: 4px;
}
```

<demo
    vue="../examples/data-table/density.vue"
    ssg="true"
/>

> The block / inline paddings apply to the header, data cells, group header row, expansion row and empty state (the empty state adds the block padding on top of `--caomei-space-4`); the selection column width applies to both the header and data rows. Defaults are `--caomei-space-2` / `--caomei-space-3` / `1%` / `--caomei-space-2`, so the look is unchanged until overridden.

## Pagination

`paginator` shows the paginator and `rows` sets rows per page; bind the current page with `v-model:page` (controlled). Providing `rowsPerPageOptions` renders a rows-per-page selector in the paginator; switching it emits `update:rows` (use with `v-model:rows`) and derives the page again by preserving the current first-row offset (in controlled pagination it also emits `update:page`, leaving slicing to the parent). Without `paginator` no slicing happens and all rows are rendered. With `lazy`, pagination is server-side: the provided `data` is not sliced further (it should already be the current page) and the page count comes from `totalRecords` (defaulting to `data.length`, which yields a single page — pass it for server-side pagination). Page changes emit `page` (`{ page, rows, first, pageCount }`). `lazy` must be set at mount. Under `lazy`, row selection is **page-scoped**: the controlled `selection` maps only rows on the current page, and `update:selection` likewise contains only current-page rows (`selectAllScope="all"` is the exception, see "Row selection"); when uncontrolled, replacing the `data` reference (a page change or a same-page refresh) clears the internal selection without emitting `update:selection`, while mutating the same array in place does not trigger it (replace the reference instead). To keep selections across pages, have the parent aggregate the controlled `selection`.

**Automatic page reset and parent coordination**

- **Default behavior**: with client-side pagination, **replacing the `data` reference** (a refresh, deletion, or refetch after filtering) or changing the sort **returns to the first page** (the upstream `autoResetPageIndex` default); mutating the same array in place does not trigger it. Under `lazy` (server-side pagination) it does **not** reset by default. Pass `:auto-reset-page-index="false"` to keep the current page (recommended for client-side pagination only).
- **Controlled pagination**: an automatic reset emits **both `update:page` and `page` (page 1)**; the parent decides whether to accept it — ignore both while refreshing (or defer them), then write `page` back once the data settles.
- **Out-of-range page recovery**: under controlled pagination the component does not clamp the page. When shrinking data makes the current page invalid, the parent reclaims it (for example `Math.min(page, Math.max(1, Math.ceil(total / rows)))`). **Uncontrolled pagination** clamps only when `rows` / `totalRecords` change and emits one `update:page`; by default (automatic reset on) replacing the `data` reference returns to the first page, and once automatic reset is off a shrinking `data` array is not self-healed by clamping — switch to a controlled `page` if you need that.
- **Rows per page**: persist the preference with `v-model:rows` (such as localStorage); under **uncontrolled pagination**, when `totalRecords` changes the component only clamps the page and never rolls back the chosen page size.

> The pagination container is right-aligned by default (`flex-end`), unlike PrimeVue's centered paginator; to center it or use another alignment, override `--caomei-data-table-pagination-justify` (see "Style customization") instead of adding a selector-level override.

<demo
    vue="../examples/data-table/pagination.vue"
    ssg="true"
/>

## Cell tooltips and large tables

Default cells (those without a `cell` renderer) carry a per-cell tooltip: the full text shows on hover when truncated. Each cell maps to one tooltip instance, so large tables pay extra mount cost (local reference: 60 rows × 8 columns costs roughly 0.5–0.6 s more than `cell` renderers and adds 480 tooltip instances).

For bulk rendering, pass `:cell-tooltips="false"` to turn per-cell tooltips off: cells keep the single-line ellipsis and width cap but lose the tooltip wiring, while `cell` renderers and header tooltips are unaffected. It is on by default (output unchanged); when tooltips are still wanted at scale, prefer `cell` renderers for key columns and switch the rest off.

## Column visibility and order

Both are **controlled** reads (the component ships no column-switch UI; render your own controls and write the arrays back):

- `columnVisibility`: keys are column `key`s; `false` hides a column and `true` shows it explicitly. Unlisted columns stay visible, and everything is visible by default.
- `columnOrder`: keys in display order; unlisted columns move to the end keeping their relative order. Column-definition order applies by default.

```vue
<CaomeiDataTable
    :data="rows"
    :columns="columns"
    :column-visibility="{ score: false }"
    :column-order="['name', 'city']"
/>
```

Invalid identifiers never change the output: unknown column keys and duplicates warn in development (`columnVisibility` ignores unknown keys; a duplicate in `columnOrder` only takes effect once), and production stays silent. Removing the prop restores the default rendering.

- **Hidden columns stay in sync**: the header, body, empty-state `colspan` and frozen offsets all count visible columns only; hidden cells are not rendered and their `#cell-*` slots are skipped.
- **Frozen columns**: `frozen` columns stay within their pinned group and keep the column-definition order inside it; `columnOrder` only applies to the middle (unpinned) area and cannot move columns out of a pinned group.
- **Expander column**: a column with `expander: true` cannot be hidden (the controlled entry is ignored), which keeps the header consistent with its row buttons.

## Column sizing and persistence

`columnSizing` (controlled, in `px`) overrides a column definition's `width`: positive values apply, while missing or non-positive values fall back to `width`. Column-width interaction has two options: enable `resizableColumns` for the built-in handle, arrow keys and double-click or `Enter` / `Space` reset, or build your own interaction and write this object back; persistence (localStorage and the like) is always the consumer's job.

```
<CaomeiDataTable :data="rows" :columns="columns" :column-sizing="sizing" />
```

- Controlled widths win over the definition `width` and also feed frozen-column offsets, the minimum-width calculation and the truncation cap.
- Only positive pixel values are accepted; invalid values fall back silently (no warning, no rendering change).
- Without `columnSizing` the behaviour is unchanged (`table-layout: auto`, widths follow the content).

<demo
    vue="../examples/data-table/column-sizing.vue"
    ssg="true"
/>

<demo
    vue="../examples/data-table/column-resizable.vue"
    ssg="true"
/>

`resizableColumns` renders a drag handle in the header (off by default): pointer drag writes pixel widths back to `columnSizing`, the handle is focusable, arrow keys step by `columnResizeStep` (default `8`), and `Enter` / Space or double-click resets to the column definition `width`. `columnResizeMinWidth` sets the minimum width (default `48`; non-positive or non-finite values fall back to the default); both settings apply only while `resizableColumns` is on. Controlled usage writes back via `update:columnSizing` (`v-model:column-sizing`); without `columnSizing` the component keeps internal state. Handles on frozen columns stick with the header; expander and selection columns render no handle.

`columnResizeEnd` fires when an adjustment ends, with a `{ key, width }` payload: keyboard adjustments and pointer-drag ends fire when the width actually changed; a reset (double-click or `Enter` / Space) fires when a width override exists and the fallback width actually differs. On reset, `width` is the column's fallback pixel width (`150` estimate when the definition declares no `px` width); when persisting, use the column definition width rather than writing the reset value back to `columnSizing`, which would pin an auto-width column to a fixed pixel width.


<demo
    vue="../examples/data-table/column-sizing-persist.vue"
    ssg="true"
/>

Persistence example (`column-sizing-persist.vue`): the `localStorage` read happens after mount and writes only when "Save" is pressed, while "Reset" clears the stored key; parse failures, out-of-range values (`60`–`480px`), wrong types and missing fields all fall back to the defaults. The storage key, defaults and range policy are the consumer's responsibility — the library stores nothing.


## Fixed header and scrolling

With `scrollable`, the table's root container is capped at `scrollHeight` and becomes a vertical scroll area: the header sticks to the top, the paginator sticks to the bottom, and the body scrolls inside the container. A numeric `scrollHeight` is normalized to `px` (`240` → `240px`); a string is used as-is as a CSS length (`'60vh'` / `'18rem'`). Without it the container is not capped and follows the content height.

- Without `scrollable`, rendering and scrolling are unchanged (the root only scrolls when the table overflows horizontally).
- The header and paginator use `position: sticky`; the table structure is unchanged and no header is duplicated. `prefers-reduced-motion` is irrelevant here (no animation).
- Frozen columns, row expansion, `selectionMode`, sorting and `paginator` have browser regression coverage (including a hit test proving the frozen header stays on top after horizontal scrolling); row grouping only affects body rows and leaves the header and scroll container unchanged, so it has no combined regression of its own.
- The root container keeps `tabindex="0"`, so keyboard users can focus it and scroll vertically (see "Accessibility").
- Keep the cap at least as tall as the header plus one row: a smaller cap lets the header fill the scroll port and rows only appear after scrolling (`overflow: auto` neither squashes content nor grows the container).
- A string must be a valid CSS length (number plus unit, or a `calc()` / `min()` / `max()` / `clamp()` expression); a bare numeric string is treated as `px`, while empty values, `0`, negative numbers, `Infinity` and unparsable strings produce no cap (the last one warns in development).

<demo
    vue="../examples/data-table/scrollable.vue"
    ssg="true"
/>

## Frozen columns

`frozen` accepts `'left'` / `'right'` to stick a column to the edge while scrolling horizontally. Offsets accumulate from each frozen column's effective width: the larger of its declared px `width` and its px `minWidth`, falling back to 150px for non-px or missing widths; a rem / % `minWidth` only widens the rendered column and does not affect the offset, so set an explicit px `width`; one frozen column per side is recommended. When frozen columns exist the table gets a `min-width` equal to the sum of px widths so it can scroll; multiple columns on the same side accumulate from the far end.

> Frozen columns need an opaque background: the row background default changed from `transparent` to `--caomei-color-bg`, and hover / selected states mix on top of it; override `--caomei-data-table-row-bg` if you need transparency, and make sure pinned cells stay opaque.

<demo
    vue="../examples/data-table/frozen.vue"
    ssg="true"
/>

## Loading state

When `loading` is true a loading row is rendered and `aria-busy` is set; the text defaults to the current locale's "Loading" and can be overridden with `loadingText`.

## Empty state

When `data` is empty an empty state is rendered, with default text from the current locale; customize it with the `empty` slot or override the text with `emptyText`.

<demo
    vue="../examples/data-table/empty.vue"
    ssg="true"
/>

## Row styles

- `hoverable` controls row hover highlight (enabled by default).
- `striped` enables striped rows.
- `caption` renders a table caption for accessibility.
- `tableStyle` sets inline style on the inner `<table>` (e.g. `{ minWidth: '80rem' }`) without targeting `.caomei-data-table__table` through a deep selector; when it shares a property name with the auto-computed frozen-column `min-width`, this prop wins.

<demo
    vue="../examples/data-table/striped.vue"
    ssg="true"
/>

## Scope and conventions

- `data` is shallowly reactive: replace the array reference when updating (`data.value = [...]`); in-place `push` / `splice` will not trigger a re-render.
- `multiSortMeta` / `selection` / `expandedRows` / `expandedRowGroups` are likewise shallowly reactive: replace the array reference when writing back from a controlled binding (in-place mutation will not trigger a re-render).
- `key` and `accessor` use string field names and do not perform field-level type checking; use an `accessor` function when you need type-safe access.
- Currently column definitions and column slots, sorting (including multi-column sorting), row grouping, row expansion, row selection, pagination, frozen columns and loading state are all supported.

## Truncation and tooltip

Header and default cell text is truncated to a single line with an ellipsis when the column is not wide enough, and hovering shows the full text; while it fits, everything stays silent. **Only absolute column widths truncate:**

- `columns[].width` using `px` / `rem` / `em` / `ch` / `ex` / `cm` / `mm` / `in` / `pt` / `pc` (lowercase) takes effect, with the text capped at "column width − horizontal cell padding" (falling back to `1ch` when the width is smaller than the padding, so it never collapses to zero);
- percentages do not truncate (they would be re-based against the cell content box, clipping even short text), and neither do keywords such as `auto` / `min-content` or viewport units (`vh` / `vw` / `vmin` / `vmax`);
- columns without a width keep the existing wrapping behaviour;
- a sortable header's cap does not subtract the space reserved for the sort indicator (a 14px icon plus the gap; multi-column sorting adds a `1ch` index too), so a sortable column with a declared width ends up slightly wider than declared.

The tooltip is pointer-only: the trigger is the text box itself and is not focusable, so focusing a sort button never opens it.

Custom `cell` functions and `#cell-*` / `#header-*` slots are **not wrapped**; wrap the content in `CaomeiTooltipText` (`mode="auto"`) and add the single-line ellipsis styles yourself when you need the same behaviour.

## Accessibility

- Uses semantic `<table>` / `<thead>` / `<tbody>`, with `scope="col"` on header cells.
- The built-in toggle of expandable row groups is a native `<button>` carrying `aria-expanded` and an accessible name (locale-based by default, overridable with `expandRowGroupLabel` / `collapseRowGroupLabel`), and is keyboard reachable.
  - That button's `aria-label` **follows the state** ("Expand row group" while collapsed, "Collapse row group" while expanded) alongside `aria-expanded`; this is this library's trade-off (the name describes the action). If a constant name is preferred, override both labels with the same text at the usage site and let `aria-expanded` carry the state alone.
- The row-expander toggle is likewise a native `<button>` carrying `aria-expanded`, `aria-controls` (pointing at the expansion row) and an accessible name (locale-based by default, overridable with `expandRowLabel` / `collapseRowLabel`), and is keyboard reachable; the expander column's header is left blank.
- With multi-column sorting, every sorted header carries its own `aria-sort`; the priority number is visible text (it becomes part of the header button's accessible name, matching PrimeVue).
- The root scroll container is always `tabindex="0"`: when content overflows horizontally, keyboard users can Tab into it and scroll with the arrow keys (the focus ring appears only on keyboard focus). With a `caption`, the container carries `role="group"` and uses the caption as its accessible name; without one it stays focusable without a fabricated name.
- Provide a table caption via `caption`, or a visible explanation at the usage site.

## Style customization

Styles are based on CSS variables and kept low-specificity for easy overriding:

| Variable | Default | Description |
|------|------|------|
| `--caomei-data-table-border` | `--caomei-color-border` | Cell / header divider color |
| `--caomei-data-table-head-bg` | `--caomei-color-bg-elevated` | Header background color |
| `--caomei-data-table-row-bg` | `--caomei-color-bg` | Row background color |
| `--caomei-data-table-striped-bg` | `--caomei-color-bg-elevated` | Striped row background color |
| `--caomei-data-table-row-hover-bg` | 4% text color mix | Row hover background color |
| `--caomei-data-table-selected-bg` | 8% primary color mix | Selected row background color |
| `--caomei-data-table-group-bg` | `--caomei-color-bg-elevated` | Group header row background color |
| `--caomei-data-table-expansion-bg` | `--caomei-color-bg-elevated` | Row expansion area background color |
| `--caomei-data-table-cell-padding-block` | `--caomei-space-2` | Block padding of the header / cells / group row / expansion row / empty state / table-level header-footer |
| `--caomei-data-table-cell-padding-inline` | `--caomei-space-3` | Inline padding of the header / cells / group row / expansion row / empty state / table-level header-footer |
| `--caomei-data-table-toolbar-gap` | `--caomei-space-2` | Gap between items inside the table-level header / footer |
| `--caomei-data-table-selection-column-width` | `1%` | Selection column width (header and data rows) |
| `--caomei-data-table-selection-cell-padding-inline` | `--caomei-space-2` | Selection cell inline padding |
| `--caomei-data-table-pagination-justify` | `flex-end` | Pagination container main-axis alignment (PrimeVue centers it by default; set to `center` to match) |
| `--caomei-data-table-pagination-sticky-bg` | `--caomei-color-bg` | Background of the sticky paginator under `scrollable` (keeps scrolling rows from showing through) |

> Downstream override discipline: prefer the tokens above for header / row divider / striped rows / density / pagination alignment; avoid `th` / `td` / `nth-child` selectors. The `#data-table-visual-tokens` fixture and `data-table-scroll.e2e.ts` lock these hooks.

## Mobile

- The table **scrolls horizontally** on narrow screens (container `overflow-x: auto`) and keeps the header on one line; the first column is not frozen by default (use the frozen-columns option when needed).
- On touch devices put the table inside a `data-density="touch"` subtree: cell padding stays the same while font size and row height grow with the density step.
- Sort buttons and the column-resize handle keep a hit area of at least 24×24 through `.caomei-hit-target` (visual box unchanged); custom row buttons must add that primitive themselves.
- **Known limits**: turning rows into cards on narrow screens is not a built-in behaviour; implement it per product. With many columns, set widths explicitly or drop columns.

## Migration from PrimeVue

| PrimeVue | This component |
|----------|----------------|
| `<Column field="x" :header="…">` | An entry in the `columns` array: `{ key: 'x', header: … }` (`key` also serves as the default value field) |
| `<template #body="{ data }">` / `#body="slotProps"` | `<template #cell-{key}="{ row, value, index }">` (`data` maps to `row`; `slotProps.data` likewise) |
| Column-level `<template #header>` | `<template #header-{key}="{ column }">` |
| Table-level `<template #header>` / `#footer` | `#header` / `#footer` (inside the table container, above / below the table); `caption` still works for a title |
| `frozen` + `align-frozen="left" \| "right"` | `frozen: 'left' \| 'right'` (one field expresses both frozen state and docking side) |
| `<Column selection-mode="multiple" />` | Table-level `selectionMode="multiple"`; the selection column is always rendered first and **its width and styles are not configurable** (built-in `1%` width plus padding) |
| Header select-all scope (client-side pagination) | Default `page` = **current page** (selections on other pages are kept); `selectAllScope="all"` = every row in the current `data`; PrimeVue's header select-all under client-side pagination covers the whole table |
| Select-all scope prop | `selectAllScope` (`'page' \| 'all'`, default `'page'`); under `lazy` unloaded pages are never inferred |
| `scrollable` + `scrollHeight` | Same names (`scrollable` boolean; `scrollHeight` a number normalized to `px` or a CSS length string); only affects the height cap and sticky positioning, never duplicates the header |
| `rows-per-page-options` | The same-named `rowsPerPageOptions`; switching emits `update:rows` and derives the page by preserving the first-row offset |
| `@page="({ page, rows, first }) => …"` | `@page="({ page, rows, first, pageCount }) => …"` (same field shape, plus `pageCount`) |
| `rowGroupMode="subheader"` + `groupRowsBy` | The same-named `rowGroupMode` + `groupRowsBy`; splits on contiguous equal values and renders the group column as a blank placeholder in data rows (the value is not repeated) |
| `#groupheader="slotProps"` | `#groupheader="{ data, index, groupValue }"` (`data` / `index` match PrimeVue, plus `groupValue`); without the slot the group key value is rendered as a fallback |
| `#groupfooter` | **Not supported** (group footers are out of scope for this round, see [Design spec §7](/design/design-spec)) |
| `expandableRowGroups` | The same-named prop; each group header row renders a built-in toggle button (native `button` + `aria-expanded` + accessible name) |
| `v-model:expandedRowGroups` | The same-named prop (a `string[]` of group keys); controlled takes precedence, component-managed by default, and all groups start collapsed without it |
| `@rowgroup-expand` / `@rowgroup-collapse` | `@rowgroup-expand` / `@rowgroup-collapse`; payload `{ originalEvent, data }` where `data` is the group key (PrimeVue passes the raw group field value) |
| `v-model:expandedRows` (+ `dataKey`) | `v-model:expandedRows` (a `string[]` of row keys) + `rowKey`; only the row-key array form is supported (PrimeVue also accepts an array of row objects and a `{ [key]: true }` record); `rowKey` is required under `lazy` |
| `<Column expander>` | An entry in the `columns` array: `{ key, expander: true }`; that column's header is left blank |
| `#expansion="slotProps"` | `#expansion="{ data, index }"` (`data` matches; `index` is the display index, unlike the source index of `#cell-{key}`) |
| `@row-expand` / `@row-collapse` | `@row-expand` / `@row-collapse`; payload `{ originalEvent, data }` where `data` is the row |
| `sortMode="multiple"` + `v-model:multiSortMeta` | The same-named props; `field` accepts only a column key (PrimeVue also allows a field function) and `order` is `1 \| 0 \| -1` |
| Server-side sorting (fetching rows yourself) | `manualSorting` (default `false`) + `sortField` / `sort`; rows are no longer reordered locally, their order comes from `data` (`lazy` only covers pagination here, so enable `manualSorting` separately) |
| `:default-sort-order="-1"` | `sortDescFirst` (a **table-level** boolean; PrimeVue offers column-level and table-level numbers, this library only the table-level one) |
| `removableSort` | **No toggle provided**; sort keys always cycle through "asc → desc → removed" (same as the single-column path) |

> For the workflow and shared differences see [Migration from PrimeVue](/en-US/guide/primevue-migration); this component's mapping lives in [design spec §7](/design/design-spec) and this section.

<ComponentApi name="data-table" />
