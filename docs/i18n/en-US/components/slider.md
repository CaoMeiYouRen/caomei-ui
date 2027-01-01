# Slider

A slider drags to select one or more values within a numeric range; it wraps Reka UI Slider.

## Basic usage

Binding `v-model` to a number renders a single-thumb slider; `label` provides the accessible name when there is no visible heading.

<demo
    vue="../examples/slider/basic.vue"
    ssg="true"
/>

## Range selection

Binding `v-model` to an array renders multiple thumbs (the array length is the number of thumbs); `thumb-labels` provides each thumb's accessible name in order, falling back to the built-in text ("Slider" for a single thumb, "Minimum" / "Maximum" for a range).

<demo
    vue="../examples/slider/range.vue"
    ssg="true"
/>

## Orientation

`orientation="vertical"` switches to a vertical slider.

<demo
    vue="../examples/slider/vertical.vue"
    ssg="true"
/>

## Stepping and states

Constrain the value with `min` / `max` / `step`; `disabled` disables interaction. `minStepsBetweenThumbs` constrains the minimum gap between adjacent thumbs on a range slider.

<demo
    vue="../examples/slider/states.vue"
    ssg="true"
/>

## Form integration

With `name`, the slider is submitted with a native form when inside `<form>`. Reka UI submits it as an array under `name[0]` (for a range slider, `name[0]`, `name[1]` in order), and `required` participates in native validation.

```vue
<form>
  <CaomeiSlider v-model="volume" name="volume" label="Volume" required />
  <button type="submit">Submit</button>
</form>
```

## Accessibility

- Each thumb renders as a focusable element with `role="slider"`, outputting `aria-valuenow` / `aria-valuemin` / `aria-valuemax` and `aria-orientation`.
- Accessible names: use `label` for a single thumb and `thumb-labels` for a range; the priority is `thumb-labels` / `label` > forwarded `aria-label` (single thumb only) > the built-in text.
- Keyboard support: arrow keys / `PageUp` / `PageDown` adjust the value (`Shift` or the page keys accelerate), and `Home` / `End` jump to the minimum / maximum.
- When `disabled`, the thumb is not focusable and `aria-disabled` is set.
- The descriptive attributes `aria-describedby` / `aria-labelledby` are forwarded to every thumb.
- Keyboard focus shows a `:focus-visible` ring.

## Style customization

Styles are based on CSS variables and kept low-specificity for easy overriding:

| Variable | Default | Description |
|------|------|------|
| `--caomei-slider-width` | `100%` | Horizontal slider width |
| `--caomei-slider-min-width` | `min(120px, 100%)` | Horizontal slider minimum width (shrinks in very narrow containers) |
| `--caomei-slider-height` | `10rem` | Vertical slider height |
| `--caomei-slider-track-height` | `6px` | Track thickness |
| `--caomei-slider-track-radius` | `999px` | Track radius |
| `--caomei-slider-track-bg` | `--caomei-color-control-border` | Track background color |
| `--caomei-slider-range-bg` | `--caomei-color-primary` | Selected range background color |
| `--caomei-slider-thumb-size` | `18px` | Thumb size |
| `--caomei-slider-thumb-bg` | `--caomei-color-bg` | Thumb background color |
| `--caomei-slider-thumb-border` | `--caomei-color-primary` | Thumb border color |
| `--caomei-slider-thumb-shadow` | `--caomei-shadow-xs` (`0 1px 2px rgb(0 0 0 / 0.2)`) | Thumb shadow |
| `--caomei-slider-focus` | `--caomei-color-primary` | Focus ring color |

```css
.caomei-slider {
    --caomei-slider-range-bg: #16a34a;
    --caomei-slider-thumb-border: #16a34a;
    --caomei-slider-thumb-size: 22px;
}
```

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `range` (boolean) | Not exposed: derived from the model (`number` → single thumb, `number[]` → multiple thumbs) |
| `min` / `max` / `step` | Same names |
| `orientation` (`horizontal` / `vertical`) | Same name |
| `ariaLabel` / `ariaLabelledby` | `label` (a forwarded `aria-labelledby` still applies) |
| — | `inverted` (reverse the direction), `minStepsBetweenThumbs`, `thumbLabels`, `dir`, `name` / `required` are new here |

**Not implemented**: `invalid`, `tabindex`, `formControl`.

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

## Mobile

- At 320 / 390 / 768 the slider is `width: 100%` with a `--caomei-slider-min-width` floor of `min(120px, 100%)` by default: containers wider than 120px keep the 120px floor, while containers narrower than 120px shrink with the container without overflowing (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)); an explicit `--caomei-slider-min-width` override still takes effect.
- The thumb's visual box is 18px and its hit area extends to ≥24×24 via `caomei-hit-target` (delivered with P1), so touch dragging is unaffected.
- Touch density changes neither the thumb nor the track size (the height, the 6px track and the 18px thumb are fixed tokens); touch usability comes from the ≥24×24 hit area provided by `caomei-hit-target`.

<ComponentApi name="slider" />
