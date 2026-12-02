# DragSort

A sortable list container. Desktop uses native drag and drop and touch uses long-press plus synthetic dragging; every item also gets move-up / move-down buttons so keyboard and screen-reader users never depend on gestures. The order is controlled through `v-model`.

## Basic usage

The default slot renders each item; `item-key` keeps item identity (provide it for object items). The move-up / move-down buttons are built in and do not need to be repeated in the slot. With `handle` configured, the six-dot handle on the left is the only drag entry point, with a 44×44 touch target; list items do not take part in text selection while dragging.

<demo
    vue="../examples/drag-sort/basic.vue"
    ssg="true"
/>

## Keyboard and accessibility

- **Move up / down**: native buttons at the end of each item; the first up and last down are disabled automatically.
- **Focus retention**: after activation focus stays on the same item's button in that direction instead of jumping to the start.
- **Position announcement**: an `aria-live="polite"` region announces "Moved to position N".
- **Drag alternative**: keyboard users never simulate a drag; `sort` and `v-model` behave the same on both paths.

## Cross-container and long press

- **Cross-container**: two containers with the same `group` can exchange items through the kernel; this stage has no cross-container E2E, so verify it in your target combination before relying on it.
- **Touch**: long-press for `longPressDuration` (250ms by default) to drag; `handle` limits the drag handle and `ignore` excludes interactive elements such as buttons and inputs.
- **Handle size**: with `handle` configured, the handle is the only drag entry point; keep its touch target at least 44×44 and set `touch-action: none` with `cursor: grab`. The example offsets a 44px handle with a negative margin so the row does not grow.
- **Text selection**: list items default to `user-select: none` so a mouse drag does not select text; to keep text selectable, set `user-select: text` explicitly on that element (`ignore` only excludes the drag origin and does not restore selection).
- **Auto scroll**: the kernel provides edge auto-scrolling; this stage only covers single-container sorting, so long-list auto-scroll is not separately verified.
- **Controlled rollback**: handled by the consumer by default; with `rollbackOnReject` the component restores the external order when the parent does not write back within the same flush.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `modelValue` | `T[]` | `[]` | Sorted values (`v-model`) |
| `disabled` | `boolean` | `false` | Disable dragging and move buttons |
| `group` | `string` | — | Cross-container group |
| `handle` | `string` | — | Drag handle selector; the whole item by default |
| `ignore` | `string` | — | Selector that does not start a drag |
| `longPressDuration` | `number` | `250` | Touch long-press duration (ms) |
| `itemKey` | `(item, index) => string \| number` | — | Item key; primitives default to the value, objects to the index |
| `rollbackOnReject` | `boolean` | `false` | Restore the external order when the parent does not write back |

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `update:modelValue` | `T[]` | The full array after sorting |
| `sort` | `{ from, to, values }` | Position change (drag and buttons share it) |

## Slots

| Slot | Description |
|------|-------------|
| `default` | Item content with `{ item, index }` |
| `empty` | Content for an empty list |

## Style customization

| Variable | Default | Description |
|----------|---------|-------------|
| `--caomei-drag-sort-gap` | `--caomei-space-2` | Gap between items |

> The drag kernel is `@formkit/drag-and-drop` (MIT, no runtime dependencies). The component layer never exposes kernel types, so future upgrades stay internal.

<ComponentApi name="drag-sort" />
