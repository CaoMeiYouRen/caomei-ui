# ColorPicker

The color picker pairs a swatch trigger button with an overlay panel that contains a saturation/brightness area, a hue slider and a hex input; it composes the Reka UI ColorArea / ColorSlider / ColorField primitives, while the preset swatches are a built-in radio group (`radiogroup` + `aria-checked`; Reka's `ColorSwatchPicker` is not used, see the design spec §7).

## Basic usage

Bind a color string with `v-model`; `label` is the trigger button's invisible accessible name.

<demo
    vue="../examples/color-picker/basic.vue"
    ssg="true"
/>

## Formats

`format` controls how the `v-model` value is serialized: `hex` (default, `#rrggbb`), `rgb` (`rgb(r, g, b)`) or `hsb` (`hsb(h, s%, b%)`).

The model accepts `#rgb` / `#rrggbb` / `#rrggbbaa`, `rgb()` / `rgba()`, `hsl()` / `hsla()` and `hsb()` / `hsba()` strings (parsing boundaries: `rgb()` / `rgba()` require commas, `hsl()` / `hsla()` saturation and lightness must carry `%`, and modern space-separated syntax such as `rgb(0 255 0)` or `hsl(120 100% 50%)` is unsupported and also falls back to `defaultColor`); **named colors (such as `red`) and `oklch()` are not supported** and fall back to `defaultColor`. **Transparency is not supported**: an input carrying alpha is stripped to 6-digit hex (`#rrggbb`). Empty or invalid values display `defaultColor` (default `#ff0000`) without writing back to the model.

<demo
    vue="../examples/color-picker/options.vue"
    ssg="true"
/>

## Panel and states

- `inline`: render the panel inline, without a trigger button or overlay.
- `swatches`: preset swatches (a `radiogroup` / `aria-checked` radio group navigated with arrow keys / Home / End), selected on click; no swatch row is rendered when omitted.
- `showInput`: whether to show the hex input, defaults to `true`.
- `disabled` / `invalid`: disabled and invalid states.

## Accessibility

- The trigger button's accessible name resolves as `label` > forwarded `aria-label` > the built-in "Color" text; `invalid` marks `aria-invalid`.
- Every focusable control inside the panel (area / hue thumbs, hex input, swatch buttons) takes its **accessible name** and `aria-roledescription` from the built-in locale messages; the area thumb's `aria-valuenow` and `aria-valuetext` share one source (both derived from the model and integral), while the hue thumb's `aria-valuetext` is Reka's raw number. The swatches form a `radiogroup` (arrow keys / Home / End move and select within the group, the selected swatch's `aria-checked` follows the model, and roving tabindex keeps a single Tab stop); buttons are named by their color value.
- Keyboard: arrow keys adjust the area / hue; arrow keys / Home / End move and select within the swatch group; Enter or blur commits the input.
- **Known limitations**: the hue thumb's `aria-valuetext` remains Reka's raw number (no localization needed).

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `format` (`hex` / `rgb` / `hsb`) | Same names (identical values) |
| `inline` / `disabled` / `invalid` | Same names |
| `defaultColor` | Same name |
| — | `showInput` (show/hide the text field), `swatches` (custom preset palette) and `label` are new here |

**Intentional behaviour differences**: with `format="hex"` PrimeVue's `v-model` is a 6-digit hex string **without `#`**, while this library always uses a standard CSS color string `#rrggbb` (drop the `#` add/remove shim when migrating); for `format="rgb"` / `"hsb"` PrimeVue uses `{ r, g, b }` / `{ h, s, b }` **objects**, while this library uses **strings** (`rgb(r, g, b)` / `hsb(h, s%, b%)`); the alpha channel is not supported.

**Not implemented**: `appendTo`, `overlayClass` / `panelClass` (the panel is portalled and its layering/appearance are managed by the library), `formControl`, `tabindex`.

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

## Mobile

- At 320 / 390 / 768 the portal panel is `min(260px, available width)` wide and always stays inside the viewport; when the available width allows, all three widths use the 260px fixed panel (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- The `inline` form switches to `min(260px, 100%)` and follows its container, so it never breaks out of a narrow parent.
- Touch target: the trigger height uses `--caomei-control-height-md` and the hue thumb and area knob keep a ≥24×24 hit area through an invisible extension (delivered with P1); with `data-density="touch"` the trigger and type size grow; the panel is portaled to `body`, so a density attribute on an ancestor does not reach it — put it on `<html>` when needed (see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)).

<ComponentApi name="color-picker" />
