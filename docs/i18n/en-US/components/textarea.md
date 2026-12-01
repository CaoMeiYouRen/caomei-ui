# Textarea

A textarea receives multiple lines of text, suited to notes, descriptions and similar input.

## Basic usage

Two-way bind the value with `v-model`.

<demo
    vue="../examples/textarea/basic.vue"
    ssg="true"
/>

## Sizes and rows

Switch the size with `size`, and control the number of initially visible lines with `rows`.

<demo
    vue="../examples/textarea/sizes.vue"
    ssg="true"
/>

On touch devices, set `data-density="touch"` on an ancestor to enlarge control heights and font sizes in that subtree. The density axis is orthogonal to the `size` tiers; see [Touch density axis](/en-US/guide/mobile#touch-density-axis-and-size-overrides).

## Auto resize

With `autoResize`, the height follows the content in both directions and no scrollbar appears; `rows` still acts as the initial minimum height, and `resize` is fixed to `none` (a manually dragged size is overwritten by the next measurement).

<demo
    vue="../examples/textarea/auto-resize.vue"
    ssg="true"
/>

> The height is unbounded; to cap it, layer `max-height` on `.caomei-textarea__control` at the usage site (the native `overflow-y: auto` then scrolls the overflow).

## States and resizing

`disabled` disables, `readonly` makes it read-only, and `invalid` marks a validation failure; `resize` controls whether manual resizing is allowed.

<demo
    vue="../examples/textarea/states.vue"
    ssg="true"
/>

## Accessibility

- `label` provides an accessible name when there is no visible label and maps to `aria-label`; `label` takes precedence over a passed-in `aria-label`, and the passed-in value applies when `label` is not provided (or empty).
- When `invalid`, it outputs `aria-invalid="true"`.
- `class` lands on the root element; native attributes such as `maxlength` / `required` are forwarded to the inner `textarea`.

## Events and exposed API

Besides `update:modelValue`, it also provides `focus`, `blur` and `change`; `focus()` / `blur()` and the inner `textareaRef` are exposed via `defineExpose`.

> Width: `width: 100%` by default to fit form grids; to constrain the width, control it at the usage site with a container or `max-width` (see [Theming and styles §4.1](/design/theming), Chinese).

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `auto-resize` | `autoResize` (defaults to `false`; when on, `resize` is forced to `none` and `rows` becomes the initial minimum height; there is no cap — add `max-height` at the usage layer) |
| `size` (`small` / `large`) | `size` (`sm` / `lg`) |
| `invalid` | Same name |
| `fluid` | Drop it: `width: 100%` by default |
| `rows` / `placeholder` / `name` / `id` | Same names |

**Not implemented**: `variant` (`outlined` / `filled`), `formControl`.

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

## Mobile

- At 320 / 390 / 768 the field is `width: 100%` capped by the consumer's container, with no narrow-screen rule of its own (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- With `autoResize` the height follows the content and no scrollbar appears (`rows` is the initial min-height), while the upper bound comes from a `max-height` on the consumer; narrow screens get no horizontal scroll.
- With `data-density="touch"` the min-height and type size grow (see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)).

<ComponentApi name="textarea" />
