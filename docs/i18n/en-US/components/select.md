# Select

A select chooses a single value from a list of options; it wraps Reka UI Select.

## Basic usage

Two-way bind the selected value with `v-model` and pass the options via `options`.

<demo
    vue="../examples/select/basic.vue"
    ssg="true"
/>

## Object options

`options` accepts arbitrary objects; `optionLabel` / `optionValue` set the fields (or accessor functions) for the display text and the value. Values may be strings or numbers.

<demo
    vue="../examples/select/object-options.vue"
    ssg="true"
/>

> For a searchable single-select (PrimeVue `Select filter`), use [`CaomeiAutoComplete`](./auto-complete.md) instead: Reka Select fixes `role="listbox"` on its panel, so a search input inside it would violate `aria-required-children` — `filter` is therefore not provided on Select.
>
> Field resolution: the string form of `optionLabel` / `optionValue` supports `a.b` dot-paths. When `optionValue` does not resolve to a string or number (`null`, a boolean, a missing field), that option is **not rendered**; when `optionLabel` resolves to no text, the option's text is empty and the trigger falls back to `placeholder`. Options whose value resolves to `null` / `undefined` emit a development-time `console.warn` (silent when `NODE_ENV === 'production'`; browser builds still log when `globalThis.process` is undefined); resolution and rendering are unchanged.
>
> An option value must not be an empty string by default: `''` on the model side means "nothing selected", so an option whose `value` is empty is treated as out-of-contract — it is **not rendered**, and a development-time `console.warn` reports it (with the option index; silent when `NODE_ENV === 'production'`; browser builds still log when `globalThis.process` is undefined). To use `''` as a **real option value** (for example "All" = `''`), enable `allowEmptyValue`: the option renders and selects normally and the model keeps `''`; "nothing selected" is still `null`, and the clear button writes `null`.
>
> ```vue
> <CaomeiSelect v-model="status" :options="statusOptions" allow-empty-value />
> ```
>
> While enabled, an internal string carries the empty value (never exposed, never written to the model or form value); a regular option whose value equals that reserved string is dropped with a warning (silently dropped in production, without a warning). Keep it off when you do not need an empty option.

## Clear

`showClear` renders a clear button **when a value is selected**; clicking it sets the model to `null` and returns focus to the trigger. Its accessible name defaults to the current locale's "Clear" text and can be overridden with `clearLabel`.

<demo
    vue="../examples/select/clear.vue"
    ssg="true"
/>

## Custom options

The `#option` slot customizes the panel option content; it receives `option` (the **raw** option object) and `selected` (whether it is the selected one). Without it, the mapped display text is rendered.

Slot content is rendered on a **single line** and truncated with an ellipsis (the panel width converges to the available width on narrow screens; see matrix #4 in [Responsive design](/design/responsive), Chinese), so control truncation yourself for multi-line or rich option content.

<demo
    vue="../examples/select/option-slot.vue"
    ssg="true"
 />

## Custom trigger display

The `#value` slot customizes the trigger display; its scope is `{ option, label, selected }`, where:

- `option`: the currently selected **raw** option object (`undefined` when no value is selected)
- `label`: the display text of the selected option (`undefined` when no value is selected)
- `selected`: whether a value is selected (`boolean`)

Without the `#value` slot, the trigger falls back to showing the mapped display text (same as `selectedLabel`) or `placeholder`.

> `#value` only affects the trigger display; **it does not affect panel option rendering** (the panel still uses the `#option` slot).

<demo
    vue="../examples/select/value-slot.vue"
    ssg="true"
 />

## Sizes

Switch the size with `size`; supports `sm` / `md` / `lg`.

<demo
    vue="../examples/select/sizes.vue"
    ssg="true"
/>

On touch devices, set `data-density="touch"` on an ancestor to enlarge control heights, font sizes and content-width caps in that subtree. The density axis is orthogonal to the `size` tiers; see [Touch density axis](/en-US/guide/mobile#touch-density-axis-and-size-overrides).

## States

`disabled` disables, `invalid` marks a validation failure; a per-option `disabled` disables a single option.

<demo
    vue="../examples/select/states.vue"
    ssg="true"
/>

## Required

`required` enables required semantics: the trigger outputs `aria-required="true"` (Reka outputs `aria-required="false"` by default), and when `name` is provided it targets the hidden native `select` to trigger native form validation. With `FormItem`, bind the slot scope's `required` and `aria-*` keys directly onto this component.

With `allowEmptyValue` together with `required` and `name`, the form value is submitted by hidden `input` elements, so native `required` validation no longer applies (a development warning is emitted); validate before submit yourself.

## Accessibility

- Built on Reka UI's native ARIA semantics, with keyboard navigation (arrow keys / Enter / Esc / type-ahead).
- `label` provides an accessible name when there is no visible label and maps to `aria-label`.
- When `required` is true the trigger outputs `aria-required="true"`; when `invalid`, it outputs `aria-invalid="true"`.
- Keep readable text inside custom `#option` content: Reka relies on a snapshot of the option text for type-ahead, so icon-only content degrades that jump (the trigger label always comes from `optionLabel` and is unaffected by slot content).
- Custom `#value` content should include readable text: if it returns empty / icon-only, ensure the trigger still has a readable `aria-label` (the component auto-fills from `label` prop when present).

## Events and exposed

No events besides `update:modelValue`; the option list is passed in a controlled way via `options`.

> Controlled behavior: when `modelValue` is not in `options`, the trigger falls back to showing `placeholder`, but the model value stays controlled and is not cleared automatically; if you need it cleared, reset it in the consumer after watching `options` change.

> Width: `width: 100%` by default, with an overridable `max-width` set by `--caomei-select-max-width` (see [Theming and styles §4.1](/design/theming), Chinese). To fill its column, set the variable to `none` on the field wrapper `.caomei-select__field` or any ancestor (setting it on the inner trigger `.caomei-select` has no effect). The clear button width is controlled by `--caomei-select-clear-width` (default `1.25rem`, also set on the field wrapper or an ancestor).
>
> Where `class` and `style` land: the component uses `inheritAttrs: false`; `class` / `style` land on the **field wrapper** `.caomei-select__field` (the width-limiting element), while the `id` prop and the other `data-*` / `aria-*` fall-through attributes land on the trigger `.caomei-field.caomei-select`. Custom classes therefore reach the field wrapper; to override `max-width`, use a token (`style="--caomei-select-max-width: none"` or an ancestor variable), because a single class loses to the component's scoped rule on specificity. Previously `class` / `style` landed on the trigger and this version moves them to the field wrapper; if a consumer used component classes to style the trigger (border / background / padding), switch to an ancestor `:deep(.caomei-select)` or the existing tokens.
>
> Scroll: the page scroll is not locked when expanded by default (`bodyLock` defaults to `false`) to avoid layout jumps from the disappearing scrollbar; on mobile the background may therefore scroll — pass `body-lock` to lock it.

## Style customization

| Variable | Default | Description |
|------|------|------|
| `--caomei-select-bg` / `--caomei-select-bg-hover` / `--caomei-select-bg-active` | field background / 4% text mix / 8% text mix | trigger default / hover / active background |
| `--caomei-select-border` / `--caomei-select-border-hover` / `--caomei-select-border-active` | control border / 16% text mix / 24% text mix | trigger default / hover / active border |
| `--caomei-select-radius` | `--caomei-radius-md` | trigger radius |
| `--caomei-select-gap` | `--caomei-space-1` | trigger icon / text gap |
| `--caomei-select-padding-end` | field shell horizontal padding | trigger end padding (icon / clear button reservation) |
| `--caomei-select-disabled-bg` | `--caomei-color-bg-elevated` | disabled background |
| `--caomei-select-item-highlighted-bg` | 8% text mix | Option hover / keyboard highlight |
| `--caomei-select-item-selected-bg` | 10% `primary` mix | Selected option background |
| `--caomei-select-item-selected-color` | `--caomei-color-primary-text` | Selected option text color |
| `--caomei-select-item-selected-highlighted-bg` | 16% `primary` mix | Selected option hover / keyboard highlight |

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `options` | Same name |
| `option-label` / `option-value` | `optionLabel` / `optionValue` (field name or accessor function; `a.b` dotted paths supported; options whose resolved value is not a `string` / `number` are not rendered) |
| `optionDisabled` | The `disabled` field on the option object |
| `showClear` | `showClear` (clears the model to `null` and returns focus to the trigger) |
| `required` | `required` (trigger `aria-required`; targets the hidden native `select` when `name` is provided) |
| `fluid` | Drop it: a `20rem` cap applies by default; set `--caomei-select-max-width` to `none` for true full width (the component's inline `style` lands on the field wrapper) |
| `inputId` | `id`; `aria-label` → `label` |
| `size` (`small` / `large`) | `size` (`sm` / `lg`) |
| — | The `#option` slot (receiving the raw option object and its selected state) is new here |
| — | The `#value` slot (custom trigger display with scope `{ option, label, selected }`) is new here |

**Searchable single select**: PrimeVue's `filter` is **not implemented** — Reka Select keeps `role="listbox"` on the panel element, so a search box inside it would become an owned child of the listbox and violate WAI-ARIA `aria-required-children`; use `CaomeiAutoComplete` for searchable single select (it **allows free text**, a difference from PrimeVue's "value must come from the options" — see the [AutoComplete page](./auto-complete.md) and the [Backlog](/plan/backlog), Chinese).

**Panel height**: the option viewport is capped at `min(15rem, popper available height)` and scrolls inside the panel beyond that (~9 items); override `max-height` on `.caomei-select__viewport` for taller lists. `scrollHeight` is still not supported (height is driven by content plus the cap).

**Not implemented**: `filter` / `filterPlaceholder` / `filterMatchMode` / `filterFields`, `editable`, `optionGroupLabel` / `optionGroupChildren`, `scrollHeight` / `dataKey`, `variant` (`outlined` / `filled`), `labelId` / `labelStyle` / `labelClass`, `appendTo` and panel style/class forwarding.

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration); see this section for the Select differences.

## Mobile

- At 320 / 390 / 768 the panel width is `max(trigger width, content width)` capped by the available width, with the 768 tier aligning the panel `min-width` to the trigger and long options truncated by an ellipsis (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- The field is `width: 100%` with a `--caomei-select-max-width` cap that narrow screens can override to `none` on the field wrapper; the clear button keeps a ≥24×24 hit area via `caomei-hit-target` (delivered with P0).
- Opening does not lock page scroll by default (`bodyLock` defaults to `false`), so the background still scrolls on mobile — pass `body-lock` to lock it; the control height and type size grow with `data-density="touch"` (see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)).

<ComponentApi name="select" />
