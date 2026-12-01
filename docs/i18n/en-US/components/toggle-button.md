# ToggleButton

A toggle button toggles the pressed / unpressed state on a single button (such as bold or italic in a toolbar); it wraps Reka UI Toggle.

## Basic usage

`v-model` two-way binds the pressed state (`boolean`); when there is no visible text, provide an accessible name via `label`.

<demo
    vue="../examples/toggle-button/basic.vue"
    ssg="true"
/>

## Icon usage

For icon-only buttons, use `label` to provide the accessible name.

<demo
    vue="../examples/toggle-button/icon.vue"
    ssg="true"
/>

## State labels

`onLabel` / `offLabel` set the visible text for the pressed and unpressed states; **both must be provided** to take effect, and providing only one is treated as no label. The default slot takes precedence over the state labels.

> Intentional difference from PrimeVue: PrimeVue ships built-in `Yes` / `No` defaults for the two state labels, while this library ships no default text, so when neither prop is given the default slot renders (empty by default).

<demo
    vue="../examples/toggle-button/labels.vue"
    ssg="true"
/>

## Sizes

Switch the size with `size`; supports `sm` / `md` / `lg`.

<demo
    vue="../examples/toggle-button/sizes.vue"
    ssg="true"
/>

On touch devices, set `data-density="touch"` on an ancestor to enlarge control heights and font sizes in that subtree. The density axis is orthogonal to the `size` tiers; see [Touch density axis](/en-US/guide/mobile#touch-density-axis-and-size-overrides).

## States

The pressed state is determined by `v-model`; `disabled` disables interaction.

<demo
    vue="../examples/toggle-button/states.vue"
    ssg="true"
/>

## Accessibility

- The control renders as a native `<button>` (implicit button role); `aria-pressed` outputs `true` / `false`.
- Supports keyboard focus and toggling with Space / Enter.
- The visible text is its accessible name; for icon-only buttons, use `label` to provide the accessible name (mapped to `aria-label`).
- With state labels the visible text follows the pressed state, so the accessible name changes too; override `label` when a fixed accessible name is required.
- When both visible text and `label` are provided, `label` should contain or equal the visible text to avoid a mismatch between the accessible name and the visible label (WCAG 2.5.3).
- Keyboard focus shows a `:focus-visible` ring and respects `prefers-reduced-motion`.

## Form integration

This component does not provide native form submission (the hidden input Reka UI Toggle generates inside a form has incomplete semantics); for a switch that participates in form submission, use Switch or Checkbox.

## Mobile

- At 320 / 390 / 768 the control follows its container, with no narrow-screen rule of its own: the height comes from `--caomei-toggle-button-height` (mapped to the control-height token by the `size` tier) and the width from the content and container (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- With `data-density="touch"` the height and type size grow with the tier (36 / 44 / 52px at touch density; see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)).
- Known boundary: the three widths were not measured individually.

## Style customization

Styles are based on CSS variables and kept low-specificity for easy overriding:

| Variable | Default | Description |
|------|------|------|
| `--caomei-toggle-button-gap` | `--caomei-space-1` | Gap between the icon and the text |
| `--caomei-toggle-button-radius` | `--caomei-radius-md` | Border radius |
| `--caomei-toggle-button-height` | from the `size` step | Height (sm 28 / md 36 / lg 44) |
| `--caomei-toggle-button-padding-x` | from the `size` step | Horizontal padding (sm 8 / md 12 / lg 16) |
| `--caomei-toggle-button-padding-y` | `0` | Vertical padding |
| `--caomei-toggle-button-font-size` | from the `size` step | Font size (sm 12 / md 14 / lg 16) |
| `--caomei-toggle-button-active-bg` | `--caomei-color-primary` | Pressed background and border color |
| `--caomei-toggle-button-active-color` | `--caomei-color-primary-foreground` | Pressed text color |

> Step-derived variables (`height` / `padding-x` / `font-size`) are declared by the component on its own element and must be overridden on the `.caomei-toggle-button` element itself; setting them on an ancestor such as `:root` will not take effect.

```css
.caomei-toggle-button {
    --caomei-toggle-button-active-bg: #16a34a;
    --caomei-toggle-button-radius: 999px;
}
```

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `on-label` / `off-label` | `onLabel` / `offLabel` (**both must be provided** to render the two states; otherwise the default slot is used) |
| `aria-label` | `label` (visually hidden accessible name) |
| `disabled` | Same name |
| `size` (`small` / `large`) | `size` (`sm` / `lg`) |
| — | The default slot carries the icon and content (express icons with `@lucide/vue` components) |

**Intentional difference**: PrimeVue ships built-in `Yes` / `No` defaults for the two states, while this library **ships no default text**.

**Not implemented**: `on-icon` / `off-icon` (string icon classes; express icons with `@lucide/vue` components in the default slot — no `#icon` slot is added).

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

<ComponentApi name="toggle-button" />
