# AutoComplete

> Migration: PrimeVue `Select filter` (searchable single-select) maps to this component; note that it supports free input (Enter / blur commits arbitrary text) — if the value must come from the option list, see the "AutoComplete 严格选项模式" item in the [Backlog](/plan/backlog) (Chinese).

AutoComplete is an input that combines asynchronous suggestions with free input: you can pick from the suggestion list or type any text as the value. It wraps Reka UI Combobox.

## Basic usage

`v-model` is a `string` in single-select mode. Clicking the trigger on the right or focusing the input opens the suggestion panel, and typing filters by `label`.

<demo
    vue="../examples/auto-complete/basic.vue"
    ssg="true"
/>

Options can be strings (where `label` equals `value`) or `{ label, value, disabled? }` objects. `value` must be a non-empty string by default and unique within a single component; a suggestion whose `value` is empty is not rendered by default and a development-time `console.warn` reports it (silent when `NODE_ENV === 'production'`). With `allowEmptyValue` the empty option renders and selects normally and the model keeps `''`; "nothing selected" then becomes `undefined` (or `[]` when multiple), clearing writes `undefined`, and a regular suggestion whose value equals the internal reserved string (never exposed) is dropped with a warning.
>
> ```vue
> <CaomeiAutoComplete v-model="filter" :options="filterOptions" allow-empty-value />
> ```

## Async suggestions

Listen to the `complete` event to fetch suggestions on demand: it fires after input pauses for `debounce` milliseconds (300 by default) with the current input text. Use `loading` to show a loading indicator while fetching.

<demo
    vue="../examples/auto-complete/async.vue"
    ssg="true"
/>

> Continuous typing resets the timer, so `complete` fires once after the input actually pauses.
>
> By default Reka filters suggestions again on the client by `label`, so suggestions returned by a fuzzy / semantic server search whose `label` does not contain the query are filtered out. Enable `ignore-filter` for such cases and make sure the server results are relevant.

## Multiple

Enable `multiple` to select several values; `v-model` becomes `string[]`, selected values render as removable tags, and the input only shows the placeholder when there are no tags.

<demo
    vue="../examples/auto-complete/multiple.vue"
    ssg="true"
/>

## Free input and clear

- In single-select mode, pressing `Enter` or blurring after typing free text commits the text as `modelValue` (if a suggestion is highlighted, it is selected instead).
- Selecting a suggestion commits its `value` and renders its `label` back into the input.
- In single-select mode with `clearable` (default `true`), a clear button appears when there is a value; it is hidden when `clearable` is `false` or in multiple mode.
- `complete` fires after input pauses, and `select` fires when a value is committed (selecting a suggestion or committing free text); in multiple mode, clicking a selected item to deselect it also fires `select` with the toggled value, while removing a value via the tag remove button only fires `update:modelValue`.

## Accessibility

- Reka Combobox gives the input `role="combobox"` and `aria-autocomplete`, and associates the panel via `aria-expanded` / `aria-controls`.
- Use `label` for an accessible name when there is no visible label; `id` lands on the inner input for an external `<label for>`.
- When `required` is true the input outputs `aria-required="true"`, and with `name` it targets the hidden form control to trigger native validation; with `allowEmptyValue` the form value is submitted by hidden `input` elements, so native `required` no longer applies (development warning) — validate before submit yourself.
- The empty state and the open trigger use localized text (`autoComplete.empty` / `autoComplete.open`), overridable via `emptyLabel` / `openLabel`.
- Disabled suggestions output `data-disabled` and cannot be selected.

## Sizes

Switch the size with `size` (`sm` / `md` / `lg`, default `md`).

On touch devices, set `data-density="touch"` on an ancestor to enlarge control heights, font sizes and content-width caps in that subtree. The density axis is orthogonal to the `size` tiers; see [Touch density axis](/en-US/guide/mobile#touch-density-axis-and-size-overrides).

## Style customization

Styles are based on CSS variables and kept low-specificity for easy overriding:

| Variable | Default | Description |
|------|------|------|
| `--caomei-auto-complete-max-width` | `--caomei-select-max-width` | Maximum field width |
| `--caomei-select-max-width` | `20rem` | Default width cap for select-like controls |
| `--caomei-auto-complete-item-highlighted-bg` | 8% text mix | Option hover / keyboard highlight |
| `--caomei-auto-complete-item-selected-bg` | 10% `primary` mix | Selected option background |
| `--caomei-auto-complete-item-selected-color` | `--caomei-color-primary-text` | Selected option text color |
| `--caomei-auto-complete-item-selected-highlighted-bg` | 16% `primary` mix | Selected option hover / keyboard highlight |

```css
.caomei-auto-complete {
    --caomei-auto-complete-max-width: 28rem;
}
```

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `suggestions` | `options` (`string` or `{ label, value, disabled }`; **field names are fixed** — there is no `optionLabel` / `optionValue`) |
| `optionDisabled` | The `disabled` field on the option object |
| `dropdown` / `multiple` | Same names |
| `showClear` | `clearable` (clears the model and emits `clear`) |
| `delay` | `debounce` (waits this many ms after typing stops before emitting `complete`; local filtering itself is immediate and can be turned off with `ignoreFilter`) |
| `minLength` | `ignoreFilter`: this library filters locally while typing by default; pass `ignoreFilter` to filter yourself |
| `required` | `required` (input `aria-required`; targets the hidden form control when `name` is provided) |
| `inputId` | `id`; `aria-label` → `label` |
| `size` (`small` / `large`) | `size` (`sm` / `lg`) |
| — | `loading`, `emptyLabel` and `bodyLock` are new here |

**Not implemented / not exposed**: `forceSelection` — this library **allows free text** (Enter / blur commits the typed value); validate yourself when the value must come from the option list (evaluation in the [Backlog](/plan/backlog), Chinese); `optionGroupLabel` / `optionGroupChildren` option groups, `completeOnFocus`, `typeahead`, `scrollHeight`, `dataKey`, `variant` (`outlined` / `filled`), `appendTo` and panel style/class forwarding.

**Events**: `complete` (query) and `select` (picked value) mirror PrimeVue; `focus` / `blur` / `clear` are also available.

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

## Mobile

- At 320 / 390 / 768 the panel width is `max(trigger width, content width)` capped by the available width, with long options truncated by an ellipsis; at 768 the panel `min-width` matches the trigger (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- The panel width converges from the popper's available width, so it always stays inside the viewport and needs no extra container constraint on narrow screens.
- The control min-height uses `--caomei-auto-complete-min-height` (falling back to `--caomei-control-height-md`) and the type size `--caomei-font-size-md`, both larger with `data-density="touch"`; the clear button keeps a ≥24×24 hit area through an invisible extension (see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)).

<ComponentApi name="auto-complete" />
