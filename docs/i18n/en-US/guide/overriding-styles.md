# Overriding styles downstream

This page is for teams wiring caomei-ui into a product: how to change the look **without copying component styles or reaching for `!important`**.

> The evaluation behind the `@layer` decision is recorded in [CSS `@layer` strategy evaluation](/design/governance/2026-11-24-phase43-m2-3-layer-strategy) (conclusion: **not adopted**); **this page is the source of truth for override rules**. Consumer-visible changes in 1.5.0 are listed in the [1.5.0 upgrade notes](/release-notes/1.5.0).

## Order of preference: start with the lightest

1. **Tokens** (first choice): theme variables `--caomei-*` and per-component hooks `--caomei-<component>-*`. Library rules read them with a fallback (`var(--caomei-button-bg, var(--caomei-color-primary))`), so **no extra specificity is needed**. The two levels take effect differently:
   - **Global semantic tokens** (`--caomei-color-*` / `--caomei-control-height-*` / `--caomei-space-*` / `--caomei-radius-*`): declaring them on `:root` or any ancestor works (the element's own declaration consumes the inherited value as its fallback).
   - **Component hooks** (`--caomei-button-bg` / `--caomei-button-height`, and so on): when a size class (`--sm|md|lg`) or `tone` already declares the hook **on the button element itself**, an ancestor declaration loses to that element-level declaration (inherited custom properties always lose to the element's own declaration — specificity is not involved). Declare it on the component root class instead (`.social-btn { --caomei-button-height: 40px }`), or override the size source token (`--caomei-control-height-md`).
2. **Component API**: prefer `variant` / `tone` / `size` / `wrap` / `block` / `rounded` over restyling.
3. **Your own class**: add a class to the component root and lift specificity with an app-level scope (see below).
4. **`!important`**: last resort; record the removal condition on the app side and drop it once upstream fixes the gap (see "`!important` usage and registry" below).

Common token families:

| Family | Examples | Notes |
| :--- | :--- | :--- |
| Semantic colors | `--caomei-color-primary` / `--caomei-color-danger-text` | Brand and text colors; presets are documented in [Theming §4](/design/theming) |
| Control sizes | `--caomei-control-height-sm/md/lg` | Affects fields and buttons; `data-density="touch"` raises the whole scale |
| Component hooks | `--caomei-button-bg` / `--caomei-popover-radius` | Component-specific; `--caomei-button-bg` is read by **solid** variants only (`secondary` / `ghost` use `--caomei-button-text` / `--caomei-button-border`) |
| Spacing / radius / motion | `--caomei-space-*` / `--caomei-radius-*` / `--caomei-motion-*` | Broad blast radius; override at the app root |

> After overriding solid / state color tokens, **state contrast becomes your responsibility** (same-value rewrites are unaffected; new color values need a WCAG check); see [Theming](/design/theming) for presets and contrast rules.

## Root scope and the dark copy (`html:root`)

Theme tokens are declared in `theme.css` on `:root` / `[data-preset='minimal']` and on the dark block `:is(.dark, [data-theme='dark'])` — all at (0,1,0); the `data-scheme="auto"` system dark block and preset dark blocks `:is([data-preset='…'].dark, [data-preset='…'][data-theme='dark'])` are (0,2,0), and the preset + `data-scheme="auto"` system dark block `[data-preset='…'][data-scheme='auto']:not(.light, [data-theme='light'])` is (0,3,0). An override written only on `:root` is **at the same specificity** as the library and depends on stylesheet order; `html:root` (0,1,1) beats the library base and dark blocks (0,1,0), but not the (0,2,0) / (0,3,0) auto and preset-auto blocks — use the matching higher-specificity selectors below.

The dark block **re-declares** background, text, border, primary and other tokens. Because `html:root` also beats the (0,1,0) dark block, a light-only override keeps applying in dark mode: when your value differs by scheme you **must write a dark copy** (`html:root.dark, html:root[data-theme='dark']`, specificity (0,2,1)). Tokens the dark block does not re-declare, or values that intentionally stay the same in both schemes, can use a single copy.

- **Root selector**: use `html:root` for global token overrides, not plain `:root`.
- **Two copies**: one light rule `html:root`, one dark rule `html:root.dark, html:root[data-theme='dark']`; write both.
- **Same element as a preset**: the preset and the dark class/attribute must sit on the same element (usually `<html>`). With a preset, use `html:root[data-preset='…']` (0,2,1) and `html:root[data-preset='…'].dark, html:root[data-preset='…'][data-theme='dark']` (0,3,1) to beat both preset blocks; do not write only `[data-preset='…']` (same specificity as the library).
- **`data-scheme="auto"`**: the base auto dark block lives under `@media (prefers-color-scheme: dark)` as `[data-scheme='auto']:not(.light, [data-theme='light'])` (0,2,0); write the dark copy inside the same media query using `html:root[data-scheme='auto']` (0,2,1). With a preset, the preset-auto dark block is (0,3,0); use `html:root[data-preset='…'][data-scheme='auto']` (0,3,1) inside the same media query.
- **Portal and Teleport**: Dialog content and Select / AutoComplete dropdowns mount under `body` via Portal, so tokens declared on a local wrapper do not inherit into them; put shared tokens on `html:root` or attach component hooks / a global class to the teleported element (see the examples below). The Toast viewport renders where `CaomeiToastProvider` sits in the host DOM (toast items Teleport into the viewport), so tokens declared on a local ancestor do inherit to the viewport and items; cross-page Toast overrides are still best placed on `html:root` or an outer Provider wrapper.

```css
/* Light + dark copies; both are needed so dark does not keep the light value.
   A brand color usually also updates its solid / text pairing tokens: -solid (not
   re-declared by dark, single copy suffices), -foreground and -text (re-declared
   by dark, add a dark copy) */
html:root {
    --caomei-color-primary: #1da1f2;
    --caomei-color-primary-foreground: #fff;
    --caomei-color-primary-solid: #1da1f2;
    --caomei-color-primary-text: #1d4ed8;
}

html:root.dark,
html:root[data-theme='dark'] {
    --caomei-color-primary: #60a5fa;
    --caomei-color-primary-foreground: #0b0b0d;
    --caomei-color-primary-text: var(--caomei-color-primary);
}

/* Higher-specificity form when a preset and dark share the same element (do the same for -solid / -text) */
html:root[data-preset='caomei'] {
    --caomei-color-primary: #e63946;
}

html:root[data-preset='caomei'].dark,
html:root[data-preset='caomei'][data-theme='dark'] {
    --caomei-color-primary: #ff6b6b;
}

/* System dark copy for data-scheme="auto"; with a preset use html:root[data-preset='…'][data-scheme='auto'] */
@media (prefers-color-scheme: dark) {
    html:root[data-scheme='auto'] {
        --caomei-color-primary: #60a5fa;
    }
}
```

> After overriding solid / state tokens, foreground/background contrast in dark mode is still your responsibility; see [Theming](/design/theming) for the full pairing contract (`-solid` / `-foreground` / `-text`).

## Unlayered styles and `@layer`

The library's `theme.css` and component styles are **unlayered**, and the library will not move into `@layer` (see the [CSS `@layer` strategy evaluation](/design/governance/2026-11-24-phase43-m2-3-layer-strategy)). In the CSS cascade an unlayered normal declaration always beats a layered one regardless of specificity, so overrides placed inside `@layer` actually lose to the library:

```css
/* Does not work: a layered rule loses to unlayered library rules, even at higher specificity ((0,3,0) > library root (0,2,0)) */
@layer app-overrides {
    .app .page-actions .caomei-button { border-radius: 0; }
}

/* Works: keep overrides unlayered; prefer tokens, then specificity / :deep() */
.app .page-actions .caomei-button { border-radius: 0; }
```

- **Keep overrides unlayered**: downstream overrides must live outside every `@layer`; your own app CSS can still organise resets / utilities in layers.
- **Do not rely on load order**: unlayered rules still compete by specificity and source order; use tokens, `html:root`, an ancestor-scoped component root class, or scoped `:deep()`.
- **`!important` is not the default fix across layers**: important declarations reverse layer precedence and are harder to reason about; move the rule out of the layer and follow the registry (see "`!important` usage and registry" below).

## Specificity baseline (why two classes are not enough)

- Component root rules compile to **class + scoped attribute**, i.e. `.caomei-button[data-v-<hash>]` = **(0,2,0)**; size / tone selectors use `:where()` (zero specificity) and only declare variables.
- A downstream **two-class** rule (`.caomei-button.social-btn`) lands on the same (0,2,0), so it depends on source order — which shifts with bundlers, code splitting and CSS injection (including the base layer arriving through `sideEffects`). It is **not guaranteed** to survive an upgrade.
- The library's **state rules are stronger**: `:hover` / `:active` are `(0,4,0)` (`.caomei-button--primary[data-v-*]:hover:not(:disabled)`), while `:disabled` / `:focus-visible` and internal parts are `(0,3,0)`. A (0,3,0) override wins only the static root rule — **states still come from the library**.

| Target | Library rule example | Specificity | Recommended |
| :--- | :--- | :-: | :--- |
| Root box / static colors | `.caomei-button[data-v-*]` | (0,2,0) | (0,3,0)+ or `:deep()` with an ancestor anchor |
| Combination classes (`--block` / `--icon-only`) | `.caomei-button--block[data-v-*]` | (0,2,0) | Same |
| Internal parts | `.caomei-button--icon-only .caomei-button__icon[data-v-*]` | (0,3,0) | `:deep()` plus one more ancestor level (≥ (0,4,0)) |
| Wrapping (`--wrap`) | `.caomei-button--wrap:not(.caomei-button--icon-only)[data-v-*]` | (0,3,0) | (0,4,0)+, or change `--caomei-button-wrap-padding-y` / `--caomei-button-wrap-line-height` |
| `hover` / `active` | `.caomei-button--primary[data-v-*]:hover:not(:disabled)` | (0,4,0) | **Prefer tokens** — state colors derive from tokens via `color-mix()`, so a token change covers all three states |
| `disabled` / `focus-visible` | `.caomei-button[data-v-*]:disabled` | (0,3,0) | Same (`--caomei-disabled-opacity` / `--caomei-button-focus`) |

> `tone="neutral"` solid state rules are (0,5,0) (base class + tone class + scoped attribute + `:hover` + `:not()`) — **always prefer tokens for states**, do not race specificity class by class.

```css
/* Not guaranteed: same (0,2,0) as the library root rule, decided by source order */
.caomei-button.social-btn { border: 0 }

/* Works (static property): (0,3,0), independent of source order */
.account-page .caomei-button.social-btn { border: 0 }

/* Works (all states at once): change the token instead of fighting state selectors.
   For a branded solid color also set --caomei-button-fg; contrast becomes your responsibility */
.social-btn {
    --caomei-button-bg: #1da1f2;
    --caomei-button-fg: #fff;
}
```

```vue
<!-- Works: the scope anchors the ancestor, `:deep()` drills into the component -->
<style scoped>
.actions :deep(.caomei-button) {
    border-radius: var(--caomei-radius-full);
}
</style>
```

> Do not rely on "the library loads last": bundlers, lazy loading, CSS injection positions and the resolver's base-layer `sideEffects` all change it. A library rule moving into `:where()` also silently breaks order-based overrides.

## Override layers: token > root class > `:deep`

Pick the outermost, most stable entry point for the target: **token → component root class → `:deep()` → `!important` (registered)**.

| Target | First choice | Next | Notes |
| :--- | :--- | :--- | :--- |
| Colors / states / sizing / radius / spacing | Component or global semantic token (`--caomei-*`) | Component root class + ancestor scope | Prefer tokens for states; avoid racing (0,4,0) / (0,5,0) state selectors |
| Width caps / layout switches | Public component token (`--caomei-select-max-width`, `--caomei-dialog-width`) or prop (`tableStyle`) | Component root class + ancestor scope | Do not use `:deep()` to change structural boxes |
| Static properties on the component root | Root class + app ancestor (≥ (0,3,0)) or a scoped root class (single-root components) | `:deep()` anchored to an ancestor | Two-class selectors share specificity and rely on order — not guaranteed |
| Internal parts (when no token exists) | Scoped `:deep(.caomei-…__part)` anchored to an ancestor; global styles use ancestor + internal class | Record the gap; BEM is not frozen | Element hierarchy / tag selectors are not a contract |
| Last resort | `!important` + an app-side registry | — | State the removal condition; delete once a hook ships |

> `:deep()` only compiles inside scoped / CSS Modules style blocks; global styles can write `.app-scope .caomei-select__field .caomei-select` directly. Diagnosis order: first look for a token or prop, then choose root class vs internal part, then consider `!important`.

## Runnable example: a scoped rule hitting the button root

**Since 1.5.0**, a `CaomeiButton` without the built-in tooltip renders a single `<button>` root, so the parent's scoped rule hits it directly:

```vue
<script setup lang="ts">
import { CaomeiButton } from 'caomei-ui'
</script>

<template>
    <div class="actions">
        <CaomeiButton class="submit">
            Submit
        </CaomeiButton>
    </div>
</template>

<style scoped>
/* (0,2,0): your class + the parent scope → applies to the button element */
.submit {
    width: 100%;
}
</style>
```

**With `tooltip` enabled** the root is a Fragment of the button and the tooltip panel (multiple roots; the trigger reuses the button itself through `as-child`, so it adds no element), and the parent scope has nowhere to land — use `:deep()`:

```vue
<style scoped>
.actions :deep(.caomei-button) { width: 100% }
</style>
```

> `:deep()` only compiles inside scoped / CSS Modules style blocks; pasting it into a global stylesheet does nothing. In global styles use `.actions .caomei-button` (the `:deep()` need comes from the parent scope, not from where the class sits).

## Common component override examples

Every example below uses only public tokens / props / root classes and does not rely on frozen internal classes; all are unlayered styles and the custom classes belong to the consumer. Values that differ between schemes need both copies per "Root scope and the dark copy".

### Select

`class` / `style` land on the field wrapper `.caomei-select__field` (the max-width element), while the trigger is the inner `.caomei-select`; `--caomei-select-max-width` must be declared on the field wrapper or an ancestor. The dropdown panel is portalled to `body`, so option color tokens belong on `html:root`.

```vue
<CaomeiSelect v-model="value" :options="options" class="status-select" />
```

```css
/* Field wrapper: width and trigger surface */
.status-select {
    --caomei-select-max-width: 100%;
    --caomei-select-radius: 999px;
    --caomei-select-bg: #f8fafc;
    --caomei-select-border: #cbd5e1;
}

html.dark .status-select,
[data-theme='dark'] .status-select {
    --caomei-select-bg: #0f172a;
    --caomei-select-border: #334155;
}

/* The dropdown is teleported to body: selected item colors live at the root, light + dark */
html:root {
    --caomei-select-item-selected-color: #1d4ed8;
}

html:root.dark,
html:root[data-theme='dark'] {
    --caomei-select-item-selected-color: #93c5fd;
}
```

### DataTable

Table tokens go on the component root (the custom class lands on `.caomei-data-table`); use the `tableStyle` prop for inner `<table>` width / styles instead of deep selectors on `.caomei-data-table__table`.

```vue
<CaomeiDataTable
    class="orders-table"
    :table-style="{ minWidth: '72rem' }"
    :columns="columns"
    :rows="rows"
/>
```

```css
.orders-table {
    --caomei-data-table-head-bg: #eef2ff;
    --caomei-data-table-row-hover-bg: #f5f3ff;
    --caomei-data-table-cell-padding-block: 12px;
    --caomei-data-table-pagination-justify: center;
}

html.dark .orders-table,
[data-theme='dark'] .orders-table {
    --caomei-data-table-head-bg: #1e1b4b;
    --caomei-data-table-row-hover-bg: #2e1065;
}
```

### Dialog

Dialog content is teleported to `body`; the component `class` passes through `$attrs` onto `.caomei-dialog__content`. Size / radius / shadow use the `--caomei-dialog-*` hooks on a global (non-scoped) custom class; panel background / text use global tokens (`--caomei-color-bg-elevated` / `--caomei-color-text`) with light + dark copies on `html:root`.

```vue
<CaomeiDialog v-model:open="open" title="Delete" class="danger-dialog">
    ...
</CaomeiDialog>
```

```css
.danger-dialog {
    --caomei-dialog-radius: 20px;
    --caomei-dialog-width: 560px;
    --caomei-dialog-shadow: 0 24px 64px rgb(15 23 42 / 24%);
}
```

### Button

Colors / radius / sizing use the `--caomei-button-*` hooks on the button root class (`class` lands on the `<button>` root); for a solid button also set `--caomei-button-fg`, and hover / active derive from `--caomei-button-bg` by default. With `tooltip` enabled (multiple roots), use an ancestor + `:deep(.caomei-button)` as above.

```vue
<CaomeiButton class="brand-action">Save</CaomeiButton>
```

```css
.brand-action {
    --caomei-button-bg: #1da1f2;
    --caomei-button-fg: #fff;
    --caomei-button-radius: 999px;
    --caomei-button-height: 40px;
}
```

### Tag

Tag is a single `<span>` root, so `class` lands on `.caomei-tag`; sizing / truncation caps use the `--caomei-tag-*` hooks on the root class. Prefer changing the global semantic tokens for tone colors (`--caomei-color-<tone>` / `--caomei-color-<tone>-text`, light + dark on `html:root`; `neutral` has no accent color and only `-solid` / `-text` etc., see [Theming](/design/theming)) instead of copying every tone block.

```vue
<CaomeiTag tone="success" class="status-tag">Published</CaomeiTag>
```

```css
.status-tag {
    --caomei-tag-height: 28px;
    --caomei-tag-padding-x: 12px;
    --caomei-tag-label-max-width: 12rem;
}
```

### Message

Message is a single `<div>` root, so `class` lands on `.caomei-message`; radius / padding / soft background mix use the `--caomei-message-*` hooks on the root class, and tone colors again prefer the global semantic tokens (`--caomei-color-<tone>` / `--caomei-color-<tone>-text`; `neutral` has no accent color and only `-solid` / `-text` etc., see [Theming](/design/theming)).

```vue
<CaomeiMessage tone="success" class="save-notice">Saved</CaomeiMessage>
```

```css
.save-notice {
    --caomei-message-radius: 12px;
    --caomei-message-padding-inline: 20px;
    --caomei-message-soft-mix: 8%;
}
```

## `!important` usage and registry

`!important` is the last resort: use it only when upstream has no token / prop and neither a root class nor `:deep()` can reliably reach the target, and record the removal condition on the app side.

- **Rule out cheaper routes first**: check component tokens, semantic tokens and props (`tableStyle`, `zIndex`) for colors / states / sizing / radius / spacing / width caps / layers; for portalled surfaces (dialog, dropdown) check whether the token belongs on `html:root` or the teleported element itself (the Toast viewport follows the Provider host position — see above).
- **Registry fields**: record each use in the app's style ledger (or a stylesheet header comment):

| Location (file / selector) | Target | Why no public entry works | Upstream removal condition | Reviewed on |
| :--- | :--- | :--- | :--- | :--- |
| `src/styles/overrides.scss` / `.legacy-form .caomei-select__field` | …… | …… | An upstream `--caomei-…` hook or fix ships | YYYY-MM-DD |

- **Cleanup discipline**: re-check the registry before every upgrade; once upstream ships a public token / prop, delete the `!important` immediately instead of turning it into permanent styles. The examples on this page do not use `!important`.

## Internal classes and structure: what is a stable contract

- **Class names are the current override entry point, not a frozen surface**: `caomei-<component>`, `caomei-<component>--<variant|size>` (BEM) are the selectors to prefer when overriding; per [Versioning & compatibility](./version-policy), DOM structure and class names are **not frozen** — re-check them against each release's notes instead of treating them as an eternal contract.
- **Internal part classes are visible but not promised stable**: e.g. `.caomei-button__content` (the text layer that owns single-line truncation / wrapping). It belongs to the component scope, so parent scoped rules need `:deep()`; internal markup changes may rename it.
- **Element hierarchy, sibling order and tag names are not a contract**: selectors such as `div > button` or `button + span` silently break when internals move.

## Anti-patterns

| Anti-pattern | Problem | Alternative |
| :--- | :--- | :--- |
| `div > button { … }` | Depends on hierarchy and tag name | Target the component class |
| `.caomei-button.caomei-button--primary { … }` | Copies an internal combination; breaks when the size/tone rule moves into `:where()` | Use `tone` / `variant` or component hook variables |
| Two-class override relying on load order | Fails when order changes | Lift to (0,3,0) or use `:deep()` |
| Unregistered `!important` | Lingers after upstream fixes | Record removal conditions and drop it with the upgrade |
| Editing `theme.css` or copying component styles | Drifts from the library on upgrade | Override variables |
| Putting overrides inside `@layer` | Unlayered rules beat layered ones, so the override loses | Keep overrides unlayered (the library is unlayered too) |

## Relation to upgrade notes

1.4.0 wrapped table headers and cells in `CaomeiTooltipText` and made button labels single-line, which forced a round of downstream adaptation; `1.5.0` restores the single element root for Button / `CaomeiTooltipText` (when the built-in tooltip is not enabled; the `tooltip` or overflow-tooltip branch still renders multiple roots) and narrows the open-state background isolation of Popover / Popconfirm. **Read the upgrade notes of every version before upgrading**, then decide whether temporary `:deep()` / `!important` workarounds can be removed:

- [1.5.0 upgrade notes](/release-notes/1.5.0)
- [1.4.0 upgrade notes](/release-notes/1.4.0)
- [Versioning & compatibility](./version-policy.md)
