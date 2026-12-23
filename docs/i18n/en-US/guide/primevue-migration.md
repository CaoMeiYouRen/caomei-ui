# Migrating from PrimeVue

This page covers the path and shared conventions only. **Design spec §7** is the single source of truth for per-component mapping; a component page keeps its own mapping and links back to §7, and §7 wins on any conflict. This page does not duplicate those tables.

## Migration path

1. **Run side by side**: this library's prefixes (`Caomei` / `caomei-` / `--caomei-*`) do not collide with PrimeVue's `p-*` / `--p-*`; switch page by page through a route or page allowlist.
2. **Map tokens first**: map `--p-*` to `--caomei-*` while keeping PrimeVue variables for pages not yet migrated; see [theming §4](/design/theming).
3. **Then replace components**: follow §7 and each component page. When controlled fields, event payloads, slots and types all change together, decide whether a bridge is worth it (next section).
4. **Copy and locale**: inject language and custom copy through `CaomeiConfigProvider`; without it, simplified Chinese is used. See [built-in copy and locale](../components/locale.md).
5. **Verify page by page**: interaction, accessible names, narrow screens and dark mode; see [responsive design §4](/design/responsive).

## Replace directly or bridge

| Signal | Replace directly | Bridge, then converge |
| --- | --- | --- |
| Call sites | Few and local | Many, across pages or shared components |
| Difference | Tag and a few prop renames | Controlled fields, events, slots and types change together |
| Old contract consumers | Current page only | Parent or shared components, tests or external callers |

A bridge carries contracts only (props / events / types), never visual parity; keep it in one place, mark its removal condition, and delete it once call sites reach zero. Three frequent constraints: do not put token bridges in a named `@layer` (the library's `:root` overrides it); with `as-child`, use `inheritAttrs: false` and bind `$attrs` to the inner trigger; components under a `components/` subfolder follow the folder prefix or need an explicit import. Component capability questions are answered by §7.

## Shared differences and common pitfalls

| Topic | PrimeVue | caomei-ui |
| --- | --- | --- |
| Controlled fields | `v-model:visible` / `v-model:value` | `v-model:open` / `v-model` |
| Semantic color | `severity` | `tone` + `variant` |
| Size tiers | `small` / `large` | `sm` / `lg` |
| Icons | `icon="pi pi-x"` string | `#icon` slot + `@lucide/vue` component |
| Validation state | `class="p-invalid"` | `:invalid` |
| Option fields | `option-label` / `option-value` | `optionLabel` / `optionValue` |
| Event payload | Native event in some components | Business value (boolean / array, ...) |
| Imperative overlays | `ref.toggle(event)` / `show` / `hide` | Declarative triggers + `v-model:open` |
| Unimplemented features | — | Read the component's "not implemented" rows in §7 first |

> Table, selector and form-control details (sort model, `lazy`, `rowKey`, width caps, `@update:*` write-back) live in the migration sections of [DataTable](../components/data-table.md), [Select](../components/select.md), [DatePicker](../components/date-picker.md) and friends.

## Prerequisites and version notes

- **Runtime**: `caomei-ui` requires Node `^22.13.0 || >=24` in `engines` (see [Installation & dependencies](./installation.md)); upgrade Node before migrating.
- **Icon dependency**: icon components come from `@lucide/vue`; declare it **directly** in the consumer `package.json` (see [Icons](../components/icons.md)) instead of relying on a transitive install.
- **Select / AutoComplete required**: both accept `required` since `1.9.0` (the trigger / input outputs `aria-required="true"`, and with `name` it triggers native form validation); it was not in `1.8.0`, where you should use the FormItem required mark plus submit-time validation. `FormItem` does not inject semantics automatically; bind its slot-scope `required` to the control explicitly.
- **Select "All / Uncategorized" options**: PrimeVue allows `null` option values; this library does not render `null` / `undefined` option values. Use the `''` sentinel with `allowEmptyValue` (the unselected model is `null`) and map `''` back to `null` at the API boundary; see [Select](../components/select.md).
- **MultiSelect width cap**: since `1.9.0` the `--caomei-multi-select-max-width` root / touch-density derived declarations are removed, so an ancestor override of `--caomei-select-max-width` drives MultiSelect directly; on `1.8.0` you still need to override both variables, and after upgrading to `1.9.0` the redundant `--caomei-multi-select-max-width` override can be removed (see the [1.9.0 upgrade guide](/release-notes/1.9.0-upgrade)).
- **FormItem vertical rhythm**: since `1.8.0` spacing is split into `--caomei-form-item-label-gap` and `--caomei-form-item-message-gap`; replace the old "single gap + negative message margin" recipe with the two variables (see [Form](../components/form.md) and the [1.8.0 upgrade guide](/release-notes/1.8.0-upgrade)).
- **Dialog layers and maximize**: since `1.8.0` modal overlays layer automatically by open order; the `--caomei-z-global` tier (`2000`) and `Dialog` `maximizable` (a header maximize / restore button emitting `maximize` / `unmaximize`) are available since `1.9.0` (not in `1.8.0`: keep manual layer patches or raise an instance `zIndex`, and use a custom fullscreen button / CSS recipe for maximize).
- **DataTable column API**: this library has no `<Column>` child component or `size` prop; define columns with `columns` or use `#cell-{key}` slots, and adjust density with tokens; `tableStyle` (since `1.9.0`) binds table-level styles to the inner `<table>` instead of deep selectors. Pass an explicit `rowKey` under `lazy`, `page` is 1-based (`first` converts via `page = Math.floor(first / rows) + 1`), and the controlled `selection` array matches by object identity — remap by `rowKey` after a refresh.
- **Toast / Confirm**: place `CaomeiToastProvider` at the app root and call `useToast().show` / `info` etc.; `ConfirmDialog` uses the Promise-style `useConfirm()` (see [Toast](../components/toast.md), [ConfirmDialog](../components/confirm-dialog.md)).
- **i18n registration**: `zh-CN` / `en-US` are pre-registered; the other 15 locales are loaded on demand from `caomei-ui/locale/<code>` and registered with `registerLocale()`. Prefer `await`-ing registration before rendering `<CaomeiConfigProvider>` (avoids a first-frame fallback and the unregistered warning); since `1.9.0` registry updates also recompute already-created providers (`1.8.0` still requires registration before the provider). See the 15-locale loader example in [Built-in copy and locale](../components/locale.md).
- **Theming and style overrides**: write global token overrides on `html:root` (light + dark copies) and prefer component tokens; unlayered styles vs `@layer`, token > root class > `:deep`, and the `!important` registry live in [Overriding styles](./overriding-styles).
- **Password outer label**: `CaomeiPassword` inherits Input's `label` (mapped to `aria-label`); do not use an outer `<label>` text and the `label` prop / `aria-label` as two accessible-name sources at once — when using a visible outer label bind it with `id` and omit `label`, otherwise use only the `label` prop (see [Password accessibility](../components/password.md#accessibility)).
- **Message / Button / Avatar notes**: Message's `#icon` slot is designed for 1em icons (the built-in alignment uses `margin-top: 0.25em`), so align custom non-1em sizes inside the slot; Button's `label` only maps to the accessible name and renders no visible text, and with `tooltip` enabled the root is a Fragment, so style overrides use an ancestor + `:deep()`; Avatar size tiers do not map one-to-one to PrimeVue — override `--caomei-avatar-size` for 48px and other non-preset sizes (see each component page).
- **ProgressSpinner arbitrary sizes**: PrimeVue passes width/height via `style`; this library uses `size` tiers (`sm` / `md` / `lg` = 16 / 24 / 32px) or overrides `--caomei-progress-spinner-size` (declare it on the component root class / element itself; see [ProgressSpinner](../components/progress-spinner.md)).
- **npm package contents**: `package.json#files` declares only `dist/` and `THIRD-PARTY-LICENSES` (npm still includes metadata files such as `package.json`, `README` and `LICENSE` automatically), and does not include `CHANGELOG.md` or migration notes; use the repository [CHANGELOG](https://github.com/CaoMeiYouRen/caomei-ui/blob/master/CHANGELOG.md), GitHub Releases and the docs site release-notes for version changes and upgrade notes (the same applies to npm packages from `1.7.0` and earlier).
- **Vuetify projects**: see [Migration from Vuetify](./vuetify-migration.md) (grid, utility classes, Form rules and component mapping).

## Width caps overview

The design rules and token scoping for control width caps live in [Theming §4.1](/design/theming); this library has no `fluid` prop — to fill a column override the matching cap token to `none` (or `100%`); see [Overriding styles](./overriding-styles) for field-wrapper vs ancestor scope.

| Component | Default cap | Override token | Scope and notes |
| :--- | :--- | :--- | :--- |
| `Select` | `20rem` | `--caomei-select-max-width` | Override on `.caomei-select__field` or an ancestor; `class` / `style` land on the field wrapper |
| `MultiSelect` | falls back to `--caomei-select-max-width` (`20rem` by default) | `--caomei-multi-select-max-width` (higher priority) | Since `1.9.0` an ancestor override of the select variable also applies; `1.8.0` needs both variables |
| `AutoComplete` | falls back to `--caomei-select-max-width` (`20rem` by default) | `--caomei-auto-complete-max-width` | Same linkage as MultiSelect |
| `DatePicker` | date `12rem` / with time `15rem` / range `18rem` / month·year `13rem` | `--caomei-date-picker-max-width` | Does not inherit the select variable; defaults come from content tiers inside the component |
| `TimePicker` | `input` mode is `fit-content` (shrinks to content); `wheel` / `both` use `11.5rem` with seconds / `8.5rem` minutes only; 12-hour adds `3.75rem` | `--caomei-time-picker-max-width` | Does not inherit the select variable; overriding stretches both forms |
| `InputNumber` | `12rem` | `--caomei-input-number-max-width` | The touch density axis opens the cap to `none` by default |
| `Input` / `Textarea` | no cap | — | Width comes from the container (`width: 100%`) |

> Under the touch density axis (`data-density="touch"`), the caps of `Select` / `MultiSelect` / `AutoComplete` / `InputNumber` open to `none`; `DatePicker` / `TimePicker` do not open their caps with the density axis (heights and font sizes still grow).

## Post-migration checklist

- [ ] `v-model:*`, event names and payloads follow §7 / component pages; type check passes.
- [ ] Controlled table state (`multiSortMeta` / `expandedRowGroups` / `expandedRows` / `selection` / `page`) is written back on `@update:*`.
- [ ] `lazy` tables pass an explicit `rowKey`; `first` is converted to one-based `page`.
- [ ] PrimeVue-only naming (`pi pi-*`, `severity`, `small` / `large`, `fluid`) is gone.
- [ ] Overlay open / close / Esc / focus return re-verified; narrow screens and dark mode have no overflow or missing copy.
- [ ] Every bridge has a removal condition; bridges with zero call sites are deleted.

## Related reading

- [Design spec §7: migration mapping](/design/design-spec)
- [Theming](/design/theming), [responsive design](/design/responsive)
- [Component overview](../components/index.md), [icons](../components/icons.md), [built-in copy and locale](../components/locale.md)
