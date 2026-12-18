# InputNumber

An input number records numeric values and supports range limits, stepping and decimal precision.

## Basic usage

Two-way bind the number with `v-model`; the type is `number | null` (`null` when cleared).

<demo
    vue="../examples/input-number/basic.vue"
    ssg="true"
/>

## Sizes

Switch the size with `size`; supports `sm` / `md` / `lg`.

<demo
    vue="../examples/input-number/sizes.vue"
    ssg="true"
/>

On touch devices, set `data-density="touch"` on an ancestor to enlarge control heights, font sizes and content-width caps in that subtree. The density axis is orthogonal to the `size` tiers; see [Touch density axis](/en-US/guide/mobile#touch-density-axis-and-size-overrides).

## Range, stepping and precision

`min` / `max` clamp the value on blur and step; `step` controls the increment; `precision` controls the number of decimal places.

> Commit timing: input commits to `v-model` on blur or Enter, and clearing commits `null`.
> `step` must be greater than 0, otherwise it falls back to 1; `precision` must be an integer from 0–20, the same domain as `minFractionDigits` / `maxFractionDigits`: the value feeds `Intl.NumberFormat`, where larger limits require ES2023 Intl v3; out-of-range values are treated as unset and no rounding is applied. Rounding takes effect on blur, Enter, step and Home / End, and rounds by precision before clamping to `min` / `max`.
> When `min` / `max` have more decimal places than `precision`, the committed value is rounded by `precision` and may be slightly below the boundary (it never goes out of range).
> `v-model` changes driven from outside backfill the input immediately.
> `name` is used for native form submission and requires the component to be inside a `<form>`; outside a form no hidden input is rendered.

<demo
    vue="../examples/input-number/step.vue"
    ssg="true"
/>

## Grouping and fraction digits

`useGrouping` (default `true`) controls grouping separators such as thousands separators; `minFractionDigits` / `maxFractionDigits` (integers from 0–20) control the fraction digits used for display and rounding, with `precision` taking precedence over `maxFractionDigits`. Grouping and the decimal separator follow the locale injected by `CaomeiConfigProvider` / `provideLocale`; override with the `locale` prop.

<demo
    vue="../examples/input-number/format.vue"
    ssg="true"
/>

> `useGrouping` defaults to `true` (matching PrimeVue); `minFractionDigits` only pads the display without changing the model, while `maxFractionDigits` also rounds the model to that precision. Non-integers outside 0–20 are treated as unset, and when `minFractionDigits` is greater than `maxFractionDigits` the minimum is dropped to avoid an `Intl` error.
> When `precision` is greater than `maxFractionDigits`, `precision` wins for both display and rounding.
> When the external model or `min` / `max` has more fraction digits than `maxFractionDigits`, the display is rounded to `maxFractionDigits` (for example `max=1.005` displays as `1.01`); the model value is unchanged and always clamped by `min` / `max`.

## States

`disabled` disables, `readonly` makes it read-only, and `invalid` marks a validation failure; `controls="false"` hides the increment/decrement steppers.

<demo
    vue="../examples/input-number/states.vue"
    ssg="true"
/>

## Accessibility

- `label` provides an accessible name when there is no visible label and maps to `aria-label`; `label` takes precedence over a passed-in `aria-label`, and the passed-in value applies when `label` is not provided (or empty).
- When `invalid`, it outputs `aria-invalid="true"`.
- The input is `role="spinbutton"` and supports arrow-key steps, PageUp / PageDown for tenfold steps, and Home / End to jump to `min` / `max`; `min` / `max` map to `aria-valuemin` / `aria-valuemax`.
- The steppers use built-in localized labels (increase / decrease), overridable via `increaseLabel` / `decreaseLabel`; they are disabled automatically at `min` / `max` and support press-and-hold continuous stepping.
- `class` lands on the root element; native attributes such as `required` are forwarded to the inner `input`.

## Events and exposed API

Besides `update:modelValue` (committed on blur or Enter), it also provides `focus`, `blur` and `change` (payload is the normalized `number | null`, fired on blur, Enter and stepper clicks); `focus()` / `blur()` and the inner `inputRef` are exposed via `defineExpose`.

> Arrow-key / PageUp / PageDown stepping also updates `v-model` but does not fire `change` separately (`change` fires only at the commit points above).

> Width: `width: 100%` by default, with an overridable `max-width` set by `--caomei-input-number-max-width` (see [Theming and styles §4.1](/design/theming), Chinese); set the variable to `none` to fill its column.

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `use-grouping` | `useGrouping` (defaults to `true`) |
| `min-fraction-digits` / `max-fraction-digits` | `minFractionDigits` / `maxFractionDigits` (integers 0–20; the former only pads the display, the latter also rounds the model) |
| `precision` | `precision` (takes precedence over `maxFractionDigits`) |
| `show-buttons` | `controls` |
| `min` / `max` / `step` | Same names |
| — | `increaseLabel` / `decreaseLabel` (button accessible names) are new here |

**Not implemented**: `mode` (`decimal` / `currency`), `currency` / `currencyDisplay`, `prefix` / `suffix`, `format` / `localeMatcher`, `buttonLayout`, icon customization such as `incrementIcon` / `decrementIcon`.

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

## Mobile

- At 320 / 390 / 768 the field is `width: 100%` and its cap comes from `--caomei-input-number-max-width` or the consumer's container (see the width note above); with `data-density="touch"` that cap opens up to `none` (see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)).
- The number input shrinks first (`flex: 1` + `min-width: 0`) while the step buttons stay tappable (`flex-shrink: 0`); with steppers the field's horizontal padding is `0` and button width follows the available component width: `clamp(24px, 14%, min(control height, 44px))` (about 26.6px at the default `12rem` cap, growing to the control height / 44px cap in wider containers; overridable with `--caomei-input-number-button-width`). Narrow containers yield space to the value — the 11-digit grouped value `40,000,000,000` stays fully visible at the default `12rem` cap — while wider containers (especially full-width touch density) give the buttons a larger touch target. Narrow screens never crop the buttons (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).

<ComponentApi name="input-number" />
