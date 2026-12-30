# Form

`CaomeiForm` / `CaomeiFormItem` are an **independent composition layer**: `Form` owns layout, submit orchestration and the minimal validation layer, while `FormItem` owns the label, hint, error and accessibility ids. Built-in validation covers three cases only — required (expressed through `validate`), a custom function, and server-error back-fill. It ships **no rules DSL** and does not change the existing field contracts; the controlled `invalid` / `error` channels keep working.

## Basic usage

The default slot scope of `FormItem` provides `id` / `name` / `aria-labelledby` / `aria-describedby` / `invalid` / `required` / `aria-required`. Bind the keys you need to the inner field component:

<demo
    vue="../examples/form/basic.vue"
    ssg="true"
/>

```vue
<CaomeiForm @submit="onSubmit">
    <CaomeiFormItem label="Name" name="name" hint="Enter a name">
        <template #default="{id, name: fieldName, invalid, ...aria}">
            <CaomeiInput
                :id="id"
                v-model="formName"
                :name="fieldName"
                :invalid="invalid"
                v-bind="aria"
            />
        </template>
    </CaomeiFormItem>
</CaomeiForm>
```

## Slot scope

| Key | Description |
| --- | --- |
| `id` | Control id; an explicit `id` wins, otherwise generated per instance (SSR-safe) |
| `name` | Form field name, passed through |
| `aria-labelledby` | Id of the visible label; `undefined` when `label` is absent |
| `aria-describedby` | Id list of the rendered hint / error; `undefined` when both are absent |
| `invalid` | `true` when controlled `invalid` is set, local validation fails or a server error applies |
| `required` | Passes `required` through so the control can bind it |
| `aria-required` | `'true'` when required, otherwise `undefined`; the component never writes it onto the inner control |

> When you spread `...aria`, strip `required` / `aria-required` explicitly (for example `{id, invalid, required: _required, 'aria-required': _ariaRequired, ...aria}` or bind the keys one by one): a native `required` on the input triggers browser validation and blocks the `submit` event, while `aria-required` only applies when you bind it.

## Form props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `novalidate` | `boolean` | `false` | Disables native validation bubbles (maps to `novalidate`) |
| `errors` | `Record<string, string \| string[] \| undefined>` | — | Server-side / submit-back errors keyed by field `name`; empty values mean no error |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | `'onSubmit'` | Form-level default validation timing; a field can override it |

## FormItem props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | generated | Control id; an explicit value wins |
| `name` | `string` | — | Form field name; used for `errors` matching and value-map assembly |
| `label` | `string` | — | Visible label text; generates the `aria-labelledby` target |
| `hint` | `string` | — | Helper hint text, associated through `aria-describedby` |
| `error` | `string` | — | Controlled error text; non-empty means invalid and has the highest priority |
| `required` | `boolean` | `false` | Renders the visible required marker and exposes it through the slot scope; does not inject control semantics |
| `invalid` | `boolean` | `false` | Forces the invalid state (red without a message is allowed) |
| `modelValue` | `unknown` | — | **Read-only** value channel: hands the value to `validate` and the form value map; never emits `update:modelValue` |
| `validate` | `(value, values) => string \| string[] \| null \| undefined \| void \| Promise<…>` | — | Field validator; a message means invalid, an empty value means valid |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | inherits `Form` | Field-level validation timing |

## Field binding

The 13 fields fall into three inheritance surfaces; no single binding rule fits all of them:

| Inheritance surface | Components | Binding guidance |
| --- | --- | --- |
| `FieldProps` + identity | AutoComplete / Input / InputNumber / MultiSelect / Select / TagsInput / Textarea | Bind `id` / `name` / `aria-*` / `invalid` |
| `FieldStateProps` + identity | Checkbox / CheckboxGroup / RadioGroup / Rating / SelectButton | Same as above; group roots are `role=group` / `radiogroup` and use `aria-labelledby` for the accessible name |
| Identity only | Switch | Bind `id` / `name` / `aria-*`; **do not bind `invalid`** — Switch has no validation-state channel, so the error text is associated through `aria-describedby` |

Where `id` and `aria-*` land is decided by each field component (for example, InputNumber / TagsInput keep `id` on the field root and `aria-*` on the inner accessible control; that is exactly why the whole object is forwarded to the component). For group controls, `aria-describedby` lands on the group root rather than each item.

## Built-in minimal validation

Required, a custom function and server-error back-fill are built in. The value comes through the read-only `modelValue` channel, and cross-field validation reads other fields from `values`:

<demo
    vue="../examples/form/builtin-validation.vue"
    ssg="true"
/>

```vue
<CaomeiForm :errors="errors" @submit="onSubmit">
    <CaomeiFormItem label="Name" name="name" :model-value="name" :validate="validateName">
        <template #default="{id, name: fieldName, invalid, ...aria}">
            <CaomeiInput :id="id" v-model="name" :name="fieldName" :invalid="invalid" v-bind="aria" />
        </template>
    </CaomeiFormItem>
    <CaomeiFormItem label="Confirm password" name="confirm" :model-value="confirm" :validate="validateConfirm">
        <template #default="{id, name: fieldName, invalid, ...aria}">
            <CaomeiInput :id="id" v-model="confirm" type="password" :name="fieldName" :invalid="invalid" v-bind="aria" />
        </template>
    </CaomeiFormItem>
</CaomeiForm>
```

- **Return value**: a returned message means invalid, an empty value means valid; only the first non-empty message of an array is rendered. Booleans are not supported: the type does not accept them; at runtime `false` means valid while `true` is rendered as the error message.
- **Timing**: `onSubmit` (default) shows no error before the first submit, then revalidates on change; `onBlur` validates when focus leaves the field (moves between inner controls do not trigger); `onChange` validates on value change.
- **Cross-field**: the second argument `values` is the form-level value map keyed by field `name`; fields without `name` are excluded.
- **Server errors**: `Form.errors` matches by `name` exactly; once the value changes, that field's server error yields until the server sends a new one (a new `errors` object or a changed message). Send a new object (`ref` / `computed` replaced as a whole); do not rely on mutating the same object with the same message.
- **Priority**: controlled `error` > local `validate` > server `errors` > `invalid` alone. A throwing validator counts as a failure (red, no message, `console.error`).
- `modelValue` is **read-only**: the component never writes the field value back, so keep `v-model` on the inner field component; when it is missing the component warns once and validates against `undefined`.

## Validation and errors (controlled channel)

A non-empty `error` implies an invalid state and renders a `role="alert"` error row. `invalid` can be used alone (for example, mark the field red before showing text). `aria-describedby` includes both the `hint` and `error` ids when both are rendered:

<demo
    vue="../examples/form/validation.vue"
    ssg="true"
/>

- Without the built-in validation, you can still write the result into `error` / `invalid` yourself.
- The error row is announced through `role="alert"`; clearing `error` after fixing the value restores the field.
- The invalid state also switches the label colour and adds the `caomei-form-item--invalid` class for global overrides.

## Submit orchestration

`CaomeiForm` renders a native `<form>`; the submit event **always calls `preventDefault()`**. `submit` is emitted only when validation passes; otherwise the first invalid field in document order receives focus:

```vue
<CaomeiForm @submit="handleSubmit">…</CaomeiForm>
```

- `submit` is not emitted when validation fails; use the field error rows or `errors` changes to detect a blocked submit.
- Async validation is awaited before deciding; with consecutive submits only the latest one settles (older submits neither steal focus nor emit `submit`).
- The `submit()` instance method calls native `requestSubmit()`, so native validation runs and the same `submit` event chain is reused.
- The instance also exposes `form` (the root `<form>` element, read-only semantics); naming it `form` instead of `formRef` is a deliberate semantic choice. The component does not promise reactive updates from that reference; read it directly when DOM access is needed.
- `novalidate` is forwarded to the native attribute to disable browser validation bubbles.
- Native attributes such as `action` / `method` are still forwarded to the root `<form>`, but they do not navigate — the `submit` event owns the submit logic.
- The component does not add loading / duplicate-submit guards; use a `loading` prop or guard inside the `submit` handler.

## Required and labels

- `required` renders a **visual asterisk only** (`aria-hidden`); it never injects `required` / `aria-required` automatically. The slot scope also provides `required` and `aria-required` for explicit binding (for example the native `required` on Input / Textarea, or the `required` prop on Select / AutoComplete / MultiSelect / Checkbox / CheckboxGroup / RadioGroup / Switch), or hand it to `validate`. Select accepts `required`, so binding the slot scope's `required` to it takes effect.
- `FormItem` renders a `<span id>` as the visible label and associates it through `aria-labelledby`; it does not render `<label for>` because group roots are not labelable. The unified form avoids an invalid `for`.
- Clicking the visible label focuses the inner visible control found by `resolveControl()`, skipping controls hidden by `aria-hidden` / `hidden` / `inert` (for example, Select's hidden native `<select>` does not capture focus); pass `:label-focus="false"` to disable it (a static string attribute is truthy and will not disable it). It only moves focus and does not change `aria-labelledby` or keyboard semantics; clicking has no effect when no control is available or the control is disabled, and Checkbox / Switch / Radio fields only receive focus without toggling their state. For a stronger association use `FloatLabel` or draw your own `<label for>` (note that InputNumber / TagsInput keep `id` on the field root, so this does not apply to them).
- Hint / error only enter `aria-describedby` when actually rendered, so no dangling references are produced.

## Relationship with FloatLabel

- `FormItem` places the label **above** the control, suitable for regular forms; `FloatLabel` floats the label **inside** the control, suitable for compact layouts.
- Do not use both visible labels on the same field, or the field gets two accessible names; when a floating label is needed, keep only the `FloatLabel` `<label>` and let `FormItem` own hint / error.

## Styling

The vertical rhythm is split by segment: label → control uses `--caomei-form-item-label-gap`, while control → hint / error (and between the two messages) uses `--caomei-form-item-message-gap`. When neither is set they fall back to the legacy `--caomei-form-item-gap`, then to `--caomei-space-1`; setting only the legacy hook keeps the exact pre-split rendering.

| Variable | Default | Description |
| --- | --- | --- |
| `--caomei-form-item-gap` | `--caomei-space-1` (4px) | Legacy unified gap; fallback for the grouped hooks |
| `--caomei-form-item-label-gap` | falls back to `--caomei-form-item-gap` | Label → control gap |
| `--caomei-form-item-message-gap` | falls back to `--caomei-form-item-gap` | Control → hint / error and message-to-message gap |
| `--caomei-form-item-label-font-size` | `--caomei-font-size-sm` (12px) | Label font size |
| `--caomei-form-item-label-line-height` | `1.4` | Label line height (unitless or `normal`) |
| `--caomei-form-item-label-color` | `--caomei-color-text` | Label text colour |
| `--caomei-form-item-required-color` | `--caomei-color-danger-text` | Required asterisk colour |
| `--caomei-form-item-required-gap` | `--caomei-space-1` | Gap between label text and asterisk |
| `--caomei-form-item-message-font-size` | `--caomei-font-size-sm` (12px) | Hint / error font size |
| `--caomei-form-item-message-line-height` | `1.4` | Hint / error line height |
| `--caomei-form-item-hint-color` | `--caomei-color-text-muted` | Hint text colour |
| `--caomei-form-item-error-color` | `--caomei-color-danger-text` | Error text colour |
| `--caomei-form-item-invalid-label-color` | `--caomei-color-danger-text` | Invalid-state label colour |
| `--caomei-form-gap` | `--caomei-space-4` (16px) | Gap between fields (`CaomeiForm` container only) |

Downstream code that used a single gap plus a negative message margin can switch to the two grouped gaps and drop the negative margin; label / message line heights move to the line-height hooks.

> **Override note for 1.8.0+**: at equal or higher specificity and later declaration order, a selector-level negative `margin-top` on `.caomei-form-item__error` / `__hint` overrides the component's new `margin` declaration (the negative `margin-top` wins instead of adding to `gap`), shifting the height of invalid fields; use `--caomei-form-item-message-gap` instead. Grouped and legacy hooks resolve on the component element, so they can be set on any ancestor subtree.

<demo
    vue="../examples/form/rhythm.vue"
    ssg="true"
/>

> `FormItem` also works standalone; then the spacing between fields belongs to the host layout. Inside `CaomeiForm`, use `--caomei-form-gap`. Neither changes the defaults.

## Accessibility

- The label is linked with `aria-labelledby` rather than `<label for>` (group roots are not labelable); clicking the label focuses the first visible focusable control (skipping `aria-hidden` / `hidden` / `inert` controls).
- `hint` / `error` enter `aria-describedby` only when actually rendered; the error row uses `role="alert"` and a failed submit focuses the first invalid field in document order.
- The required asterisk is `aria-hidden`; `required` / `aria-required` are passed through the slot scope, never injected automatically.
- Keyboard / screen-reader checks should cover tab order, error announcements and required semantics; the component ships no rules DSL.

## Mobile

- Fields follow the container (`width: 100%`), so narrow screens need no extra styling; labels sit above the control and long labels wrap naturally.
- On touch devices put the form inside a `data-density="touch"` subtree: control heights grow with the step (md 44px / sm 36px / lg 52px) and the font size rises to 16px, which avoids iOS focus zoom.
- When validation fails on submit, the **first invalid field in document order receives focus**; the component only calls `focus()`, so whether the page scrolls to it is up to the browser. The error row is announced through `role="alert"`.
- **Known limits**: multi-column layouts must collapse to one column yourself; `Form` has no built-in responsive column count.

## Migration from PrimeVue

| PrimeVue | This library |
| --- | --- |
| `Form` (`rules` / `validate`) | **No rules DSL**: use `Form`'s `errors` for server errors and `FormItem`'s `validate` for required / custom checks; declarative rule tables and async request orchestration are not supported |
| `FormField` | `CaomeiFormItem` + default slot scope; bind `id` / `name` / `aria-*` / `invalid` per the field table above |
| `Form`'s `validateOn` (submit / blur / change) | `validationMode` (`onSubmit` / `onBlur` / `onChange`), default on `Form`, overridable per `FormItem` |
| `Form`'s `errors` back-fill | Same-named `errors`: keyed by field `name`, value is a message or a message list |
| Native submit of `Form` | `CaomeiForm` always calls `preventDefault()` and owns submit through the `submit` event; `submit()` reuses native `requestSubmit()`; `submit` is not emitted when validation fails |

> See [Migration from PrimeVue](/en-US/guide/primevue-migration) for the workflow and common pitfalls.

<ComponentApi name="form" />
