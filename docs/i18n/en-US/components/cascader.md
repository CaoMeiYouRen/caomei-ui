# Cascader

Cascader selects one path from a multi-level option tree, commonly for region or organization hierarchies. `v-model` stores the full value path from root to leaf.

## Basic usage

`options` is an option tree with `children`; clicking a node with children opens the next column, while clicking a leaf commits the full path and closes the panel.

<demo
    vue="../examples/cascader/basic.vue"
    ssg="true"
/>

## Behavior

- `changeOnSelect` (default `false`) commits the current path when a parent with children is clicked.
- `clearable` (default `true`) shows a clear button when a value exists; clearing sets the model to an empty array.
- `separator` (default ` / `) joins the path labels on the trigger.
- `disabled` disables the trigger and clear button; an option's own `disabled` only blocks that node.
- The panel shrinks to its columns instead of stretching to the trigger's `min-width`: the hover highlight fills the whole column and no dead zone is left on the right; column width follows `--caomei-cascader-column-min-width` (default `10rem`) and `--caomei-cascader-column-max-width` (default `16rem`), and long labels are truncated inside the column; the panel is capped at `min(40rem, available width)` and the column container subtracts the panel's padding and border, so extra columns scroll inside the column container instead of clipping the panel.

## Control and data

- `v-model` is a value path array; an empty array or `null` means no selection.
- `options` is never mutated; the display text resolves from the value path, and a missing level is treated as no selection.
- Values follow `Select`: only `string | number`.

## Accessibility

- The trigger is a native `button` with `aria-expanded`; name it with `label`, which the component combines with the current visible text (placeholder or selected path) for `aria-label` to satisfy Label in Name (WCAG 2.5.3).
- Each panel column is `role="listbox"` and each node `role="option"` with `aria-selected` / `aria-disabled`; Enter / Space selects.
- The clear button is a separate button with an accessible name, never nested in the trigger.

## Boundary with Select

- Use Cascader only for **two or more levels**; use `Select` for a single level.
- Search filtering, remote loading and virtual scrolling are not built in; evaluate them separately when needed.

## Styling

| Variable | Default | Description |
|----------|---------|-------------|
| `--caomei-cascader-column-min-width` | `10rem` | Minimum width of each column |
| `--caomei-cascader-column-max-width` | `16rem` | Maximum width of each column; long labels are truncated inside the column |

## Mobile

- At 320 / 390 / 768 the same: the column container is capped at `min(40rem, available width)` minus the panel's padding and border, and scrolls horizontally, so the panel follows the available width (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- Columns never wrap: overflow scrolls inside the column container instead of squeezing columns to unreadable widths, while the panel as a whole stays inside the viewport.
- Known boundary: whichever of `80vw` and the popper's available width is narrower wins, so many columns on very narrow screens rely on horizontal scrolling.

<ComponentApi name="cascader" />
