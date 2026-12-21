# Message

A message shows a context-relevant piece of feedback within the current page and carries **live region announcements** (the content layer is `role="status"` by default, switchable to `role="alert"` for errors / warnings).

For **persistent inline notices that must not announce on page load**, use [Alert](./alert) — it is a **semantic preset wrapper** over this component (static tier, no `simple` variant) sharing the very same appearance layer and tokens.

## Basic usage

Provide the content via `title` / `description` or the default slot.

<demo
    vue="../examples/message/basic.vue"
    ssg="true"
/>

## Tones

Switch the semantic tone with `tone`; supports `neutral` / `primary` / `success` / `warning` / `danger`.

<demo
    vue="../examples/message/tones.vue"
    ssg="true"
/>

## Variants

Switch the visual variant with `variant`; supports `soft` (default) / `solid` / `outline` / `simple` (an inline form with no background, border or padding, often used for field validation text).

<demo
    vue="../examples/message/variants.vue"
    ssg="true"
/>

## Sizes

Switch between `sm` / `md` (default) / `lg` with `size`; it affects font size and padding, while the `simple` variant consumes no padding.

<demo
    vue="../examples/message/sizes.vue"
    ssg="true"
/>

On touch devices, set `data-density="touch"` on an ancestor to enlarge font sizes in that subtree. The density axis is orthogonal to the `size` tiers; see [Touch density axis](/en-US/guide/mobile#touch-density-axis-and-size-overrides).

## Close and actions

`closable` shows a close button and emits `close`; the `#actions` slot holds action buttons.

<demo
    vue="../examples/message/closable.vue"
    ssg="true"
/>

## Accessibility

- The message content layer is `role="status"` by default (polite announcement); error / warning cases can use `role="alert"` for an immediate announcement, while `role="none"` renders **no `role`** (outside any live region, for static persistent content — `CaomeiAlert` uses this tier). The role sits on the content layer, so the close button and `#actions` are outside the live region, avoiding interactive controls being merged into the announcement.
- It can only carry semantics as plain text; if interactive controls are needed inside the message, use a non-live-region presentation instead.
- The semantic icon is chosen by `tone` and marked `aria-hidden`; the `#icon` slot content is likewise treated as decorative (the whole thing is `aria-hidden`), so put any semantics in the text content.
- With `closable`, the close button has an accessible name (default "Close", overridable via `closeLabel`).

## Style customization

Colors come from the global semantic tokens: soft / outline / simple **text** uses `--caomei-color-<tone>-text` (`--caomei-color-neutral-text` for `neutral`), while the soft background and outline border still use `--caomei-color-<tone>`; the `solid` variant background uses the matching `--caomei-color-<tone>-solid` (`--caomei-color-neutral-solid` for `neutral`). There is also a radius override hook:

| Variable | Default | Description |
|------|------|------|
| `--caomei-message-radius` | `--caomei-radius-md` | Border radius |

```css
.caomei-message {
    --caomei-message-radius: 999px;
}
```

> The built-in icon wrapper `.caomei-message__icon` aligns 1em icons with the first title line (`margin-top: 0.25em`); when a custom `#icon` is not 1em, handle alignment (such as `margin-top` / `align-self`) inside the slot instead of relying on that margin.

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `severity` | `tone` (`success` → `success`, `info` → `primary`, `error` → `danger`, `warn` → `warning`, `secondary` / `contrast` → `neutral`; `secondary` / `contrast` / `info` are **lossy approximations**) |
| `variant="outlined"` / `"simple"` | `variant="outline"` / `"simple"`; without `variant` the default is `soft` |
| `size` (`small` / `large`) | `size` (`sm` / `md` / `lg`) |
| Default slot | Default slot, plus `title` / `description` props |
| `icon` (string icon class) | `icon` boolean (icon picked from `tone`) plus the `#icon` slot |
| `closable` | `closable` (the `#actions` slot is available for custom actions) |

**Not implemented**: `sticky` / `life` (use Toast for auto-dismissing feedback); `close-icon` / `close-button-props`. Message has no `text` variant (PrimeVue officially ships only `outlined` / `simple`).

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

## Mobile

- At 320 / 390 / 768 the message widens with its container: `width: 100%` with the width set by the consumer's container (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- The icon and close button never shrink, while the body fills the remaining width and wraps; the close button keeps a ≥24×24 hit area through an invisible extension (delivered with P0).
- Type size uses `--caomei-message-font-size` (falling back to `--caomei-font-size-md`), which grows with `data-density="touch"` (see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)).

<ComponentApi name="message" />
