# VirtualList

A flat-list virtualiser that renders only the rows near the visible window, suited to logs, messages and result lists with thousands of rows. The consumer supplies the viewport height and row height; selection, pagination and async loading stay with the consumer and can be combined with `InfiniteScroll`.

## Basic usage

<demo
    vue="../examples/virtual-list/basic.vue"
    ssg="true"
/>

```vue
<template>
    <CaomeiVirtualList
        aria-label="Task list"
        :items="items"
        :item-height="44"
        height="16rem"
    >
        <template #default="{item, index}">
            <div class="row">
                #{{ index + 1 }} {{ item }}
            </div>
        </template>
    </CaomeiVirtualList>
</template>
```

- Row height should match `item-height`; otherwise scroll positioning drifts.
- The default slot root must be a **single element**: the virtual layer clones the first non-symbol node and writes `data-index` and positioning styles onto it.

## Dynamic heights and density

<demo
    vue="../examples/virtual-list/dynamic.vue"
    ssg="true"
/>

```vue
<template>
    <CaomeiVirtualList
        :items="messages"
        :estimate-size="() => (compact ? 56 : 80)"
        height="18rem"
    >
        <template #default="{item, measureElement}">
            <article :ref="measureElement">
                {{ item.title }}
            </article>
        </template>
    </CaomeiVirtualList>
</template>
```

- `estimate-size` accepts a number or `(index) => number`; a numeric change re-measures automatically and a new callback reference also re-measures. Call `measure()` yourself only when a closure value changes without a new reference.
- Bind the `measureElement` slot function to the row root when content height matters; the virtual layer injects `data-index` onto that root, so the ref must sit there.
- **Density contract**: toggling `data-density` in CSS does not change the row estimate. When row height follows density, pass a new `item-height` / `estimate-size` or call the exposed `measure()`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | — | Row data (required); windowed by index only |
| `itemHeight` | `number` | `28` | Fixed row height in px; overridden by `estimateSize`; column width when horizontal |
| `estimateSize` | `number \| ((index: number) => number)` | — | Row-height estimate; wins over `itemHeight`; column width when horizontal |
| `overscan` | `number` | `12` | Extra rows rendered outside the visible window |
| `height` | `string \| number` | `'20rem'` | Scroll viewport height; numbers are px |
| `horizontal` | `boolean` | `false` | Virtualise horizontally |
| `empty` | `boolean` | `false` | Explicit empty state; an empty `items` array also shows it |
| `emptyText` | `string` | Locale's "No data" | Empty text; the `empty` slot wins |
| `scrollbar` | `'auto' \| 'always' \| 'hover' \| 'scroll' \| 'glimpse'` | `'hover'` | Scrollbar visibility strategy |

## Slots

| Slot | Description |
| --- | --- |
| `default` | Row content; scope `item` / `index` / `virtualItem` / `measureElement`, root must be a single element |
| `empty` | Custom empty state, replacing `emptyText` |

## Exposed methods

Use `VirtualListInstance` to type a template ref (a generic SFC cannot use `InstanceType<typeof CaomeiVirtualList>`).

| Method | Description |
| --- | --- |
| `getVirtualizer()` | Underlying virtualiser; `undefined` before mount |
| `measure()` | Re-measure all rows; call after row heights change |
| `scrollToIndex(index, options?)` | Scroll to an index; `options.align` accepts `start` / `center` / `end` / `auto` |
| `scrollToOffset(offset, options?)` | Scroll to an offset |
| `getVirtualItems()` | Current virtual window |
| `getTotalSize()` | Total height of all rows (total width when horizontal) |

## States and boundaries

- Virtualisation only changes which rows exist in the DOM; it never rewrites `items`. The window recomputes with scroll position after data updates.
- An empty `items` array or `empty` enters the empty state and skips the virtual layer; text reuses `dataView.empty`, with no new locale keys.
- The component does not own selection, pagination, async loading or controlled scroll position; scroll position is controlled imperatively through the exposed methods.
- Compared with `List`: `List` is a plain container for title / loading / empty states, `VirtualList` only windows rows. Put `VirtualList` inside `List`'s default slot when both are needed.
- Compared with `TreeVirtualizer`: tree data belongs to `TreeVirtualizer`, flat data to `VirtualList`.

## Accessibility

- The scroll viewport is focusable by default (`tabindex="0"`), so arrow keys and `PageUp` / `PageDown` scroll it; this is native browser behaviour for a focusable scroll container.
- The root defaults to `role="group"`; `role` / `aria-label` pass through and override it. Give the list an accessible name.
- A focused row that scrolls out of view is kept in the window so the focused element is never unmounted.
- List semantics (`list` / `listitem`) are not built in: the virtual layer always renders `div`s; carry the semantics in your row markup when needed.

## Mobile

- The root is a `width: 100%` fixed-height container that follows the container at 320 / 390 / 768; the height comes from `height`.
- Touch scrolling and momentum belong to the viewport; the scrollbar is hover-based by default and takes no layout width on narrow screens.
- Row heights usually grow under touch density: switch `item-height` on `data-density` or call `measure()`; the component does not read density by itself.

## Styling

| CSS variable | Default | Description |
| --- | --- | --- |
| `--caomei-virtual-list-border` | `--caomei-color-border` | Outer border colour |
| `--caomei-virtual-list-empty-bg` | `--caomei-color-bg` | Empty-state overlay background |
| `--caomei-virtual-list-scrollbar-size` | `8px` | Scrollbar thickness |
| `--caomei-virtual-list-thumb` | 60% of the muted text colour | Scrollbar thumb colour |

<ComponentApi name="virtual-list" />
