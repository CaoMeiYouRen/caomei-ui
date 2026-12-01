# Tag

A tag categorizes or labels content and supports semantic tones, several variants and a closable interaction.

## Basic usage

<demo
    vue="../examples/tag/basic.vue"
    ssg="true"
/>

## Tones

Switch the semantic tone with `tone`; supports `neutral` / `primary` / `success` / `warning` / `danger`.

<demo
    vue="../../../examples/tag/tones.vue"
    ssg="true"
/>

## Variants and sizes

Switch between `soft` / `solid` / `outline` with `variant`, between `sm` / `md` / `lg` with `size`, and toggle the pill shape with `rounded` (`--caomei-radius-full`).

<demo
    vue="../../../examples/tag/variants.vue"
    ssg="true"
/>

> soft / outline text color follows `--caomei-color-<tone>-text` for the tone (`--caomei-color-neutral-text` for `neutral`); override it per component with `--caomei-tag-text`.

On touch devices, set `data-density="touch"` on an ancestor to enlarge control heights and font sizes in that subtree. The density axis is orthogonal to the `size` tiers; see [Touch density axis](/en-US/guide/mobile#touch-density-axis-and-size-overrides).

## Closable

With `closable`, a close button is shown; clicking it emits `close` for the parent to handle the removal.

<demo
    vue="../examples/tag/closable.vue"
    ssg="true"
/>

## Truncation and tooltip

When the label does not fit inside its container it is truncated to a single line with an ellipsis, and hovering shows the full text; while it fits, everything stays silent (no `aria-describedby` on the element). Truncation kicks in when the parent constrains the tag's width — the component already declares `max-width: 100%`, and `--caomei-tag-label-max-width` (default `100%`) tightens the cap to a fixed value.

- The tooltip content is the visible label text; the trigger is the text box itself and is not focusable, so it is pointer-only (screen readers are unaffected — truncation is purely visual).
- Turn it off globally: pass `:disabled="true"` to the root `CaomeiTooltipProvider`.

## Accessibility

- The close button uses the built-in localized label, overridable via `closeLabel`.
- When `disabled`, the close button is not interactive and does not emit `close`.
- The `icon` slot places an icon before the text.

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `severity` | `tone` (`secondary` / `contrast` → `neutral`, `success` → `success`, `warn` / `warning` → `warning`, `danger` → `danger`, `info` → `primary`) |
| `value` | Default slot |
| `icon` (string icon class) | `#icon` slot (pass an `@lucide/vue` component) |
| `rounded` | `rounded` |
| — | `variant` (`soft` / `solid` / `outline`), `size` (`sm` / `md` / `lg`) and `closable` (with a `close` event) are new here |

**Intentional differences**: no `severity` / `value` aliases or props — semantic color goes through `tone` and content through the default slot; `variant` (`soft` / `solid` / `outline`) is this library's own form expression, and the `secondary` / `contrast` / `info` color mappings are lossy approximations; Tag has no `error` usage (see the [audit ledger §4.3](/design/governance/2026-09-14-momei-usage-audit), Chinese); PrimeVue Tag has no `outlined` prop (its functional props are only `value` / `severity` / `rounded` / `icon`, and `variant` is this library's own form expression); the `info` tone is listed as an open item in [the design spec §9](/design/design-spec).

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

## Mobile

- At 320 / 390 / 768 the tag follows its content: it is an `inline-flex` whose height comes from `--caomei-tag-height` (falling back to the control-tier token), and when the parent constrains the width the component truncates the label on one line and shows the full text on hover (`--caomei-tag-label-max-width` tightens the cap) (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- The close button keeps a ≥24×24 hit area via `caomei-hit-target` (delivered with P0) while the visual box is unchanged; the label is `white-space: nowrap`, so the component never wraps or scrolls.
- Type size uses `--caomei-tag-font-size`, which grows with `data-density="touch"` (see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)).

<ComponentApi name="tag" />
