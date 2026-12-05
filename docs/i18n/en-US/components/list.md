# List

A list container that standardises the title, body, loading and empty states without constraining items. Rows are usually `Cell` / `CellGroup` or custom markup; the result list and pagination stay with the consumer.

## Basic usage

<demo
    vue="../examples/list/basic.vue"
    ssg="true"
/>

```vue
<template>
    <CaomeiList title="Recent tasks">
        <CaomeiCell title="Quarterly review" description="Updated 10 minutes ago" />
        <CaomeiCell title="Mobile regression" description="Updated 1 hour ago" />
    </CaomeiList>
</template>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | — | List title; the `header` slot wins |
| `loading` | `boolean` | `false` | Loading: shows an indicator and hides the default slot |
| `empty` | `boolean` | `false` | Empty: shows the empty state when not loading |
| `emptyText` | `string` | Locale's "No data" | Empty text; the `empty` slot wins |
| `bordered` | `boolean` | `true` | Whether to draw the outer border and radius |

## Slots

| Slot | Description |
| --- | --- |
| `default` | List content (`Cell` / custom rows) |
| `header` | Custom header, replacing `title` |
| `empty` | Custom empty state, replacing `emptyText` |
| `footer` | Footer area (counts, load more, etc.) |

## States and boundaries

- Loading wins over empty: while `loading` is true only the indicator renders, even if `empty` is also true.
- The component never guesses whether content is empty; the consumer states it with `empty`, which avoids misjudging slots that render asynchronously.
- The container does not handle scrolling, pagination or virtualisation; put long lists inside [`InfiniteScroll`](/en-US/components/infinite-scroll) or [`VirtualList`](/en-US/components/virtual-list).
- Text reuses the existing `dataView.empty` / `progress.loading` strings; no locale keys were added.

## Accessibility

- Loading sets `aria-busy="true"` and the status area is `role="status"`, so assistive tech announces the locale's "Loading".
- The empty state is a plain text container and does not enter a live region; announce it yourself when the update needs immediate feedback.
- The header has no forced heading level; put an `<h2>` / `<h3>` inside the `header` slot when page-level semantics are needed.

## Mobile

- The root is a `width: 100%` column that follows the container at 320 / 390 / 768.
- Touch density: put the whole list inside a `data-density="touch"` subtree so `Cell` heights and hit targets scale with the density.

<ComponentApi name="list" />
