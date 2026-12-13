# Paginator

The paginator switches between data pages; it wraps Reka UI Pagination.

## Basic usage

Two-way bind the current page with `v-model:page`, and `total` plus `itemsPerPage` determine the page count (10 items per page by default).

<demo
    vue="../examples/paginator/basic.vue"
    ssg="true"
/>

## Edges and ellipsis

`showEdges` shows the first / last page buttons, and `siblingCount` controls how many page numbers appear on each side of the current page; with many pages they collapse into an ellipsis automatically.

<demo
    vue="../examples/paginator/edges.vue"
    ssg="true"
/>

## States

When `total` is 0, only page 1 is shown and paging is disabled; `disabled` disables all controls.

<demo
    vue="../../../examples/paginator/states.vue"
    ssg="true"
/>

## Rows per page

When `rowsPerPageOptions` is provided, a rows-per-page selector is rendered at the end of the paginator; changing it emits `update:itemsPerPage` and **preserves the current first-row offset** `(page - 1) * itemsPerPage`, deriving the new page from it (matching PrimeVue's `first` semantics) — when the offset fits less than one page, the page becomes 1. The selector's accessible name defaults to the current locale's "Rows per page" text, overridable via `rowsPerPageLabel`. Page counts and page numbers are formatted with the injected locale (for example `1,000`).

<demo
    vue="../examples/paginator/rows-per-page.vue"
    ssg="true"
/>

> Without `rowsPerPageOptions` no selector is rendered and behavior matches the previous release; `itemsPerPage` stays a controlled prop, so bind `v-model:items-per-page` to receive the new value.

## Range text

Shows "x–y of n" in the current locale; nothing renders when the total is 0. Numbers follow the locale's grouping, and the copy can be overridden via `pagination.range`. When the `#report` slot is used, the built-in range yields to it.

## Report slot

The `#report` slot renders before the page list with the scope `{ page, pages, total }` (1-based page / page count / total items; `pages` is 1 when `total` is 0). To show "showing x to y of z", compute the first / last row from `page` and `itemsPerPage` inside the slot (first row `(page - 1) * itemsPerPage + 1`, last row `min(page * itemsPerPage, total)`); this is the PrimeVue `currentPageReportTemplate` equivalent, and more complex templates can still be rendered entirely by the parent. Clamp both ends when the page can go out of range.

<demo
    vue="../examples/paginator/report.vue"
    ssg="true"
/>

## Accessibility

- The root is a `<nav>` whose accessible name resolves as `label` > forwarded `aria-label` > the current locale's pagination label (Chinese by default); a forwarded `aria-label` applies when `label` is absent (or empty). When a page has several paginators, it is best to name them individually so landmark navigation can distinguish them.
- Page numbers and paging buttons are native `<button>`s; the current page outputs `aria-current="page"`, and the ellipsis is marked `aria-hidden`.
- Page numbers and paging buttons have built-in accessible names from the current locale, overridable via `pageLabel` / `firstLabel` / `previousLabel` / `nextLabel` / `lastLabel`; `{page}` in `pageLabel` is replaced by the page number.
- The first / last page buttons are disabled automatically on the first / last page, and the paging buttons are likewise disabled at the boundaries.
- The rows-per-page selector's accessible name defaults to "Rows per page" and is overridable via `rowsPerPageLabel`; its options are the numeric choices.
- Controls wrap automatically on narrow screens to avoid horizontal overflow.

## Style customization

Styles are based on CSS variables and kept low-specificity for easy overriding:

| Variable | Default | Description |
|------|------|------|
| `--caomei-paginator-gap` | `4px` | Gap between controls |
| `--caomei-paginator-control-size` | `32px` | Control minimum width and height |
| `--caomei-paginator-radius` | `--caomei-radius-sm` | Control border radius |
| `--caomei-paginator-bg` | `--caomei-color-bg` | Control background color |
| `--caomei-paginator-border` | `--caomei-color-control-border` | Control border color |
| `--caomei-paginator-color` | `--caomei-color-text` | Control text color |
| `--caomei-paginator-active-bg` | `--caomei-color-primary` | Current-page background and border color |
| `--caomei-paginator-active-color` | `--caomei-color-primary-foreground` | Current-page text color |
| `--caomei-paginator-rows-width` | `5rem` | Rows-per-page selector width (only when `rowsPerPageOptions` is provided) |

> The rows-per-page selector height follows `--caomei-paginator-control-size` (32px by default), matching the page controls in both the default and `data-density="touch"` modes. Its font size still uses `size="sm"`; override the width with `--caomei-paginator-rows-width`.

```css
.caomei-paginator {
    --caomei-paginator-active-bg: #16a34a;
    --caomei-paginator-control-size: 36px;
}
```

### Root style hook

The root is `<nav class="caomei-paginator">`; host-provided `class` / `style` / `id` / `data-*` and all other attributes land on that node. The base class declares only four structural properties — `display` / `flex-wrap` / `align-items` / `gap` — so host classes take effect directly for properties the root does not declare (background, border, padding and so on), **without `!important`**.

- Override spacing with `--caomei-paginator-gap`; the other hooks are listed in the table above.
- To change the root `display` / wrapping / alignment, use an outer container instead of raising selector specificity on the root.
- `!important` left over from a PrimeVue migration on `background` / `border` / `padding` can be removed.

## Migration from PrimeVue

| PrimeVue | caomei-ui |
| --- | --- |
| `v-model:first` (0-based offset) | `v-model:page` (1-based page number) |
| `:rows` | `:items-per-page` |
| `:total-records` | `:total` |
| `@page="({ page, rows, first }) => ..."` | Listen to `update:page` / `update:itemsPerPage`; compute an offset as `(page - 1) * itemsPerPage` when needed |
| `:rows-per-page-options` | `rowsPerPageOptions` (listen to `update:itemsPerPage` for changes) |
| `template` (including `CurrentPageReport`) | The `#report` slot (scope `page` / `pages` / `total`; see the "Report slot" example); more complex `template` content is still rendered by the parent |

> For the workflow and shared differences see [Migration from PrimeVue](/en-US/guide/primevue-migration); this component's mapping lives in [design spec §7](/design/design-spec) and this section.

## Mobile

- At 320 / 390 the controls wrap automatically, while 768 stays on one line (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)); page controls keep a min width of `--caomei-paginator-control-size` (32px by default) so wrapping never squeezes them below a tappable size.
- The rows-per-page selector's outer width uses `--caomei-paginator-rows-width` (5rem by default) while its height stays `--caomei-paginator-control-size` (32px, matching the page controls); `data-density="touch"` only increases the type size (see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)).
- Wrapping is handled by `flex-wrap: wrap`, so narrow screens get no horizontal scroll.

<ComponentApi name="paginator" />
