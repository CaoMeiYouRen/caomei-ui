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
