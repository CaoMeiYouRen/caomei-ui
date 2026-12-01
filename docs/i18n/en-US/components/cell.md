# Cell

A cell is the basic row of a mobile list: it carries a title, a description, a value and prefix / suffix slots, while the host element (`div` / `button` / `a`) owns the click semantics.

## Basic usage

Title, description and the right-hand value are provided as props. The row height floor is `--caomei-control-height-lg` (44px on desktop, 52px under `data-density="touch"`), and the whole row is the hit target.

<demo
    vue="../examples/cell/basic.vue"
    ssg="true"
/>

## Slots and host semantics

- `#prefix` / `#suffix`: extra areas at the start and end of the row (icons, switches, badges).
- `#title` / `#description` / `#value`: override the matching prop text.
- `as` accepts `div` (default) / `button` / `a`: use `button` or an `a` with `href` for clickable rows so the native element supplies focus, keyboard and click semantics.
- `arrow` shows the chevron indicator (decorative, hidden from assistive technology).

<demo
    vue="../examples/cell/slots.vue"
    ssg="true"
/>

## Click behaviour and the chevron

With `as="button"` the default `type` is `button`; set `type` to `submit` / `reset` when needed. With `as="a"` the `href` and `target` are forwarded. The component binds no click behaviour itself: selection, navigation and analytics stay on the host element.

> `href` is a native attribute forwarded as-is: the component does not validate the URL scheme, so sanitize links from user input or a CMS in the application layer before passing them in.

## Accessibility

- Clickable rows use real interactive elements; `button` / `a` are keyboard reachable without extra `tabindex`.
- Title, description and value are plain text and add no heading level; pass a real heading through `#title` when heading semantics are needed.
- The chevron is decorative and marked `aria-hidden`.

## Style customization

| Variable | Default | Description |
| --- | --- | --- |
| `--caomei-cell-min-height` | `--caomei-control-height-lg` | Row height floor |
| `--caomei-cell-padding-y` / `--caomei-cell-padding-x` | `--caomei-space-2` / `--caomei-space-3` | Row padding |
| `--caomei-cell-gap` | `--caomei-space-3` (narrow: `--caomei-space-2`) | Gap between row areas |

## Mobile

- At 320 / 390 / 768 the same: the row's min-height comes from `--caomei-cell-min-height` (falling back to `--caomei-control-height-lg`, 44px on desktop / 52px at touch density), so the whole row is the hit area (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- Title, description and value are truncated on one line (ellipsis) so narrow screens do not overflow horizontally; even distribution in the tab bar belongs to `CaomeiTabbar`.
- For a larger touch density set `data-density="touch"` on an ancestor and the row height and type size grow together (see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)).

<ComponentApi name="cell" />
