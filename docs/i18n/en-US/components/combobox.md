# Combobox

The combobox wraps Reka UI `Combobox`: the input filters options as you type, and the model can only come from `options` (single value, `null` when nothing is selected). Unlike AutoComplete it never accepts free text; unlike Select its input is always editable.

## Basic usage

Bind a single option value (string or number) with `v-model`. Type to filter local options; when closed the input shows the selected label.

<demo
    vue="../examples/combobox/basic.vue"
    ssg="true"
/>

## Object options

`options` accepts arbitrary objects; `optionLabel` / `optionValue` set the fields (or accessor functions) for the display text and the value. Values may be strings or numbers; options without a resolvable value are not rendered.

<demo
    vue="../examples/combobox/object-options.vue"
    ssg="true"
/>

## Clear

`showClear` shows a clear button when a value is selected and the field is not disabled. Clicking it sets the model to `null` and returns focus to the input; clearing while closed does not open the panel. The accessible name defaults to the current locale's "Clear" text and can be overridden with `clearLabel`.

<demo
    vue="../examples/combobox/clear.vue"
    ssg="true"
/>

## States and sizes

`disabled` disables the field and `invalid` maps to `aria-invalid`; `size` accepts `sm` / `md` / `lg`.

<demo
    vue="../examples/combobox/states.vue"
    ssg="true"
/>

## Related components

| Component | Input behaviour | Model value |
| :--- | :--- | :--- |
| `Select` | Trigger is not editable; pick from the panel | Option value |
| `MultiSelect` | Type to filter; selections shown as tags | Array of option values |
| `AutoComplete` | Free text input, suggestions optional | **Any string** |
| `Combobox` | Type to filter; selected label shown when closed | **Must come from `options`** (single value) |

The deciding rule is **commit semantics**: use Combobox when the value must belong to a controlled set, AutoComplete for free-form input, and MultiSelect for multiple values.

## Forms and accessibility

- `name` produces a hidden form control via Reka; `required` applies to it (provide `name` too).
- `label` maps to the input's `aria-label`; `id` lands on the input for `<label for>`.
- Opening clears the search term so you can filter right away (the selected option stays highlighted); `Esc` closes and returns focus to the input, and `Tab` while open closes the panel and moves focus to the next control.
- The filter term never changes the model.
- The `#option` slot customises option content (receives the raw option and `selected`); filtering still uses the `optionLabel` text.
- Empty-string option values are dropped with a dev warning (same default as `Select`; no `allowEmptyValue`).

## Style customization

| Variable | Default | Description |
|------|------|------|
| `--caomei-combobox-item-highlighted-bg` | 8% text mix | Option hover / keyboard highlight |
| `--caomei-combobox-item-selected-bg` | 10% `primary` mix | Selected option background |
| `--caomei-combobox-item-selected-color` | `--caomei-color-primary-text` | Selected option text color |
| `--caomei-combobox-item-selected-highlighted-bg` | 16% `primary` mix | Selected option hover / keyboard highlight |

## Mobile

On touch screens the field follows the viewport and the panel stays inside it. Set `data-density="touch"` on an ancestor for larger touch targets; see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides).

<ComponentApi name="combobox" />
