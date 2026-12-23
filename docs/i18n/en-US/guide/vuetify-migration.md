# Migrating from Vuetify

This page gives the migration path and main differences for Vuetify 4 projects moving to `caomei-ui`. **Design spec §7** remains the single source of truth for per-component mapping; this page only covers constraints and common correspondences you must know before migrating. See each component page for detailed APIs.

## Prerequisites

- The runtime requires Node `^22.13.0 || >=24` (`engines` in `package.json`); upgrade Node before switching dependencies.
- Icons come from `@lucide/vue`, which must be declared directly in the consumer; Vuetify's `@mdi/font` and `mdi-*` classes are not converted automatically.
- Dark mode / theme presets and their mounting rules are covered in [Theming](./theming.md) and [Theming and styles](/design/theming); contrast after custom brand colors is the consumer's responsibility.
- This library **does not ship Tailwind / UnoCSS utility classes** (`d-flex`, `ma-*`, `text-*`, ...). Use your own CSS or layout components (`Row` / `Col`, etc.) instead.

## Grid and layout

| Vuetify | caomei-ui |
| --- | --- |
| `v-row` / `v-col` (12 columns) | [`CaomeiRow` / `CaomeiCol`](../components/row.md) (**24 columns**) |
| `cols` / `sm` / `md` / `lg` | `span` / `sm` / `md` / `lg` (breakpoints are viewport max-widths 640 / 768 / 1024px; narrower tiers override wider ones) |
| `v-container` / `v-spacer` / `v-layout` | No equivalent layout shells here; use your own layout CSS (`Container` / `Spacer` / `AppShell` are project-owned) |
| `v-row` `dense` / `gap` | `CaomeiRow`'s `gutter` (px, supports `[horizontal, vertical]`) |

> Converting a 12-column grid usually means mapping `span` values to 24 columns (for example `cols="6"` → `span="12"`); `gutter` does not shrink, so reduce it per breakpoint on narrow screens.

## Common component mapping

| Vuetify | caomei-ui | Notes |
| --- | --- | --- |
| `v-btn` | [`CaomeiButton`](../components/button.md) | `variant` / `color` → `variant` / `tone`; prefer slots for `icon` |
| `v-icon` / `mdi-*` | [`CaomeiIcon`](../components/icons.md) + `@lucide/vue` | No icon-font classes |
| `v-card` | [`CaomeiCard`](../components/card.md) | Override surface / radius with tokens |
| `v-alert` | [`CaomeiAlert`](../components/alert.md) / [`CaomeiMessage`](../components/message.md) | Both are inline notices: use Alert for persistent static notices (no live region by default) and Message when a `role=status`/`alert` announcement is needed; both support `closable` |
| `v-chip` | [`CaomeiTag`](../components/tag.md) | `color` → `tone` |
| `v-text-field` | [`CaomeiInput`](../components/input.md) / [`CaomeiInputNumber`](../components/input-number.md) | Input `prepend` / `append` → `#prefix` / `#suffix` slots (InputNumber has no prefix/suffix slots); validation state uses `invalid` |
| `v-textarea` | [`CaomeiTextarea`](../components/textarea.md) | Native `maxlength` passes through; no built-in `counter` copy |
| `v-select` | [`CaomeiSelect`](../components/select.md) | `required` available since 1.9.0 (on 1.8.0 validate before submit); for `null` option values use `''` + `allowEmptyValue` (see below) |
| `v-autocomplete` | [`CaomeiAutoComplete`](../components/auto-complete.md) / [`CaomeiCombobox`](../components/combobox.md) | AutoComplete allows free text; Combobox restricts values to options |
| `v-switch` | [`CaomeiSwitch`](../components/switch.md) | Adjust visual differences such as `inset` with tokens |
| `v-checkbox` / `v-checkbox-group` / `v-radio-group` | [`CaomeiCheckbox`](../components/checkbox.md) / [`CaomeiCheckboxGroup`](../components/checkbox-group.md) / [`CaomeiRadioGroup`](../components/radio-group.md) | Group controls use the `required` prop + `aria-labelledby` |
| `v-form` + `rules` | [`CaomeiForm`](../components/form.md) + `validate` functions (combinable with Zod) | No rules DSL; `required` renders an asterisk only and must be bound to the control |
| `v-dialog` | [`CaomeiDialog`](../components/dialog.md) | `v-model:visible` → `v-model:open`; automatic layering; `maximizable` available since 1.9.0 (use a fullscreen CSS recipe on 1.8.0) |
| `v-menu` | [`CaomeiDropdownMenu`](../components/dropdown-menu.md) | Declarative triggers; no `ref.toggle()` |
| `v-snackbar` | [`CaomeiToast`](../components/toast.md) | Place `CaomeiToastProvider` at the root and call `useToast()` |
| `v-data-table` | [`CaomeiDataTable`](../components/data-table.md) | No `v-data-table` `headers` / `items` naming or `<Column>` child; use `columns` and `#cell-{key}` |
| `v-pagination` | [`CaomeiPaginator`](../components/paginator.md) | 1-based page; convert `first` ↔ `page` |
| `v-progress-circular` | [`CaomeiProgressSpinner`](../components/progress-spinner.md) | `size` has limited tiers; override CSS variables for more sizes |
| `v-expansion-panels` | [`CaomeiCollapsible`](../components/collapsible.md) / [`CaomeiAccordion`](../components/accordion.md) | Single panel: Collapsible; exclusive group: Accordion |
| `v-tabs` | [`CaomeiTabs`](../components/tabs.md) | `v-model` binds the selected value |

## Common pitfalls

- **Select "All / Uncategorized"**: Vuetify `v-select` may use `null` as an option value; `caomei-ui` reserves `null` for "nothing selected" and does not render options with `value: null`. Use `''` as the sentinel with `allowEmptyValue`, then map `''` back to `null` at the request boundary:

```vue
<CaomeiSelect
    v-model="filterFeedId"
    :options="[{ id: '', title: 'All feeds' }, ...feeds]"
    option-label="title"
    option-value="id"
    allow-empty-value
/>
```

- **Required and native validation**: `CaomeiSelect` / `CaomeiAutoComplete` `required` exposes `aria-required` and triggers native validation when `name` is provided; with `allowEmptyValue` the form value is submitted by hidden `input` elements, so native `required` no longer applies — validate before submit.
- **Icons and visual baselines**: swapping MDI for Lucide changes icon shapes and default sizes; visual baselines with pixel assertions must be recaptured.
- **Theming and dark mode**: write token overrides on `html:root` / `html:root.dark` (or the same element as the preset), never inside `@layer`; see [Overriding styles](./overriding-styles.md).
- **Width caps**: Select / MultiSelect / AutoComplete default to a `20rem` cap; to fill a column override `--caomei-select-max-width: none` on the field wrapper (since 1.9.0 this also drives MultiSelect; on 1.8.0 also override `--caomei-multi-select-max-width`; see the PrimeVue migration page).
- **Dark mode / density / i18n**: enable as needed; `data-density="touch"` controls touch density, and the preset and dark mode must be mounted on the same element (see [Theming and styles](/design/theming)).

> For per-component differences, follow each component page ("Migration from PrimeVue / Accessibility / Mobile") and [Design spec §7](/design/design-spec); this page does not duplicate the full API tables.
