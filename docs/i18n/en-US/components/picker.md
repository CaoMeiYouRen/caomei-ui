# Picker

A general wheel picker: one or more columns of options scroll inside a fixed-height area and snap to the nearest row when they stop. It **shares the wheel interaction with `TimePicker`'s wheel mode** (snapping, momentum settle, arrow keys, programmatic alignment) with arbitrary data.

## Basic usage

`v-model` is an array aligned with `columns` (a single column is an array of length one). Before any interaction each column falls back to its first option but **does not write it to the model** — only user interaction writes back.

<demo
    vue="../examples/picker/basic.vue"
    ssg="true"
/>

## Multiple columns and looping

Columns scroll independently (no cascading reset); with `loop` the arrow keys, clicks and wheel steps wrap between the first and last option.

<demo
    vue="../examples/picker/multi.vue"
    ssg="true"
/>

## Interaction and accessibility

- **Snapping and momentum**: `scroll-snap-type: y mandatory` handles the visual snap; the logic takes `round(scrollTop / rowHeight)` 140ms after scrolling stops, which is also the path for touch inertia.
- **Programmatic alignment**: changing the value scrolls the selected row to the centre and ignores scroll events for the next 200ms so alignment is never mistaken for a user choice.
- **Loop boundary**: `loop` applies to **keyboard, clicks and wheel steps** (wrap-around); touch dragging / free scrolling is not infinite, because infinite scrolling requires duplicated option sets at both ends and decouples `scrollTop` from the current value.
- **Keyboard**: each column is a `role="listbox"` and a single Tab stop; `↑` / `↓` move one row, `PageUp` / `PageDown` five, `Home` / `End` jump to the ends.
- **Disabled and read-only**: `disabled` / `readonly` stop settle detection, keyboard, clicks and wheel steps.
- **Row height and visible rows**: `itemHeight` defaults to 36. When `visibleCount` is omitted, the row count is auto-sized from the largest option count across columns: `clamp(maxOptions, minVisibleCount, maxVisibleCount)` (defaults 3–7; all columns share the same count so column heights align): 0–3 options → 3 rows, 4 → 4, 5 → 5, 6 → 6, 7+ → 7. Passing `visibleCount` fixes that count (a positive finite value overrides auto and both bounds; non-positive or non-finite values are treated as omitted and use auto mode; use it when the layout needs a stable height); `minVisibleCount` / `maxVisibleCount` only apply to auto mode, must be positive, invalid values fall back to defaults, and `maxVisibleCount < minVisibleCount` resolves to the minimum. The column height is row height × the actual visible row count, with `(actualCount - 1) / 2` rows of blank space above and below so the first and last options can still be centered. Keep the actual count odd; with an even value (including auto results 4 / 6) the blank space still follows `(actualCount - 1) / 2` rows (e.g. 4 → 1.5 rows), so half an adjacent row shows at each column edge while the selected row stays centered. `itemHeight` must match the CSS row height (`--caomei-picker-item-height` derives from the prop), otherwise landing positions drift.

## Props

| Component | Main props |
|------|------|
| `CaomeiPicker` | `v-model`, `columns`, `disabled`, `readonly`, `loop`, `itemHeight`, `visibleCount`, `minVisibleCount`, `maxVisibleCount`, `label` |
| `CaomeiPickerColumn` | `options`, `modelValue`, `label`, `disabled`, `readonly`, `loop`, `itemHeight`, `visibleCount` |

## Style customization

| Variable | Default | Description |
|------|------|------|
| `--caomei-picker-border` | `--caomei-color-control-border` | Group border |
| `--caomei-picker-bg` | `--caomei-color-bg` | Group background |
| `--caomei-picker-column-width` | `6rem` | Width of one column |
| `--caomei-picker-item-height` | derived from `itemHeight` | Row height, must match the prop |

<ComponentApi name="picker" />
