# SelectButton

The segmented control switches between a set of mutually exclusive or multi-selectable options, presented visually as a segmented button group (equivalent to a SegmentedControl); it wraps Reka UI ToggleGroup.

> The segmented control is always horizontal (arrow keys move left / right) and offers no vertical mode.

## Basic usage

Pass options via `options` and bind the selected value with `v-model`; it is single-select by default (`multiple` off). In single-select mode, clicking the selected option does not deselect it.

<demo
    vue="../examples/select-button/basic.vue"
    ssg="true"
/>

## Object options

`options` accepts arbitrary objects; `optionLabel` / `optionValue` set the fields (or accessor functions) for the display text and the value. Values may be strings or numbers.

<demo
    vue="../examples/select-button/object-options.vue"
    ssg="true"
/>

> Field resolution: the string form of `optionLabel` / `optionValue` supports `a.b` dot-paths. When `optionValue` does not resolve to a string or number (`null`, a boolean, a missing field), that option is **not rendered**; when `optionLabel` resolves to no text, the option's text is empty. The `#option` slot still receives the raw option object.

## Multi-select

With `multiple`, `v-model` becomes an array of values, and clicking toggles an option between selected and unselected.

<demo
    vue="../examples/select-button/multiple.vue"
    ssg="true"
/>

## Sizes and states

`size` supports `sm` / `md` / `lg`; `disabled` disables the whole group and an option-level `disabled` disables a single option; `invalid` marks a validation failure.

<demo
    vue="../examples/select-button/states.vue"
    ssg="true"
/>

On touch devices, set `data-density="touch"` on an ancestor to enlarge control heights and font sizes in that subtree. The density axis is orthogonal to the `size` tiers; see [Touch density axis](/en-US/guide/mobile#touch-density-axis-and-size-overrides).

## Custom option content

Use the `#option` slot to customize each option's content (such as icon + text); the slot parameter is `{ option, selected }`. Options may carry extra fields (`SelectButtonOption` has an open index signature) for use in the slot.

<demo
    vue="../examples/select-button/icon.vue"
    ssg="true"
/>

## Mobile

- At 320 / 390 / 768: at `≤768` the options wrap by content width and share the remaining space per row (widths are no longer strictly equal), and the container grows with the rows so wrapped options are never clipped; desktop stays a single row of equal-width segments (matrix #8, see [Responsive design](/design/responsive)).
- The member's min-height uses `--caomei-select-button-item-min-height` (the control height minus the 2px border per `size` tier; the `sm` / `lg` tiers declare it in their tier rules, so overriding the variable only affects `md`), which grows with `data-density="touch"` (see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)).
- Very long labels: at `≤768` options may wrap inside the segment (`white-space: normal` + `overflow-wrap: anywhere`, segment `max-width: 100%`), so a label of about 30+ characters no longer widens the root box or causes page-level horizontal overflow at 320; desktop (>768) stays a single row of equal widths — constrain the width yourself or use the `#option` slot for extremely long text.

## Form integration

With `name`, the component is submitted with a native form when inside `<form>`: single-select submits `name=value` (no field is produced when nothing is selected), and multi-select submits by index as `name[0]`, `name[1]` and so on.

```vue
<form>
  <CaomeiSelectButton v-model="align" :options="options" name="align" label="Text alignment" />
  <button type="submit">Submit</button>
</form>
```

## Accessibility

- The root element renders `role="group"`; when there is no visible label, use `label` for the accessible name (mapped to `aria-label`). Each option is a native `<button>` outputting `aria-pressed` and `data-state`.
- Roving tabindex manages focus: arrow keys move between options, `Home` / `End` jump to the first / last, and Space / Enter toggles the selection.
- A disabled option outputs `disabled` and `data-disabled` and is excluded from pointer and keyboard interaction.
- `invalid` maps to the root element's `aria-invalid`.
- The root is `role="group"` and not a labelable element, so `<label for>` cannot associate with it; for an external label use `label` (`aria-label`) or `aria-labelledby` pointing at the label element's id.

## Style customization

Styles are based on CSS variables and kept low-specificity for easy overriding:

| Variable | Default | Description |
|------|------|------|
| `--caomei-select-button-border` | `--caomei-color-control-border` | Whole-group border and segment divider color |
| `--caomei-select-button-radius` | `--caomei-radius-md` | Whole-group border radius |
| `--caomei-select-button-bg` | `--caomei-color-bg` | Unselected segment background color |
| `--caomei-select-button-color` | `--caomei-color-text` | Unselected segment text color |
| `--caomei-select-button-gap` | `--caomei-space-1` | Gap between the icon and the text inside an option |
| `--caomei-select-button-active-bg` | `--caomei-color-primary` | Selected segment background color |
| `--caomei-select-button-active-color` | `--caomei-color-primary-foreground` | Selected segment text color |
| `--caomei-select-button-invalid-border` | `--caomei-color-danger` | Validation failure border color |

```css
.caomei-select-button {
    --caomei-select-button-active-bg: #16a34a;
    --caomei-select-button-active-color: #fff;
}
```

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `options` | Same name |
| `option-label` / `option-value` | `optionLabel` / `optionValue` (field name or accessor function; `a.b` dotted paths supported; options whose resolved value is not a `string` / `number` are not rendered) |
| `optionDisabled` | The `disabled` field on the option object |
| `multiple` | Same name (single-select holds a single value, multiple holds an array) |
| `size` (`small` / `large`) | `size` (`sm` / `lg`) |
| `invalid` / `disabled` | Same names |
| `fluid` | Drop it: `width: 100%` by default (segments fill the container) |
| `aria-labelledby` | Forwarded; `aria-label` → `label` |

**Not implemented**: `allowEmpty` (deselecting everything is not supported; reset the model yourself when a clear action is needed), `dataKey`, `formControl`.

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

<ComponentApi name="select-button" />
