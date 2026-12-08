# PageHeader

Admin page header: brings breadcrumb, title, description and actions into a fixed four-part layout. It is a presentation and layout component only — it owns no router and ships no business copy.

## Basic usage

`title` / `description` supply fallback text while `#breadcrumb` and `#actions` hold navigation and actions. On narrow viewports the actions wrap below the title, and the title and description wrap instead of truncating.

<demo
    vue="../examples/page-header/basic.vue"
    ssg="true"
/>

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | `''` | Title text; the default slot takes precedence |
| `description` | `string` | `''` | Description text; the `description` slot takes precedence |
| `headingLevel` | `1`–`6` | `1` | Heading level; runtime values outside the range are clamped to the nearest bound |

## Slots

| Slot | Description |
|------|-------------|
| `default` | Title content; takes precedence over `title` |
| `description` | Description content; takes precedence over `description` |
| `actions` | Actions area on the right; its container is not rendered when omitted |
| `breadcrumb` | Breadcrumb area above the title; its container is not rendered when omitted |

## Interaction and accessibility

- **Semantics**: the root is a `<header>` and the title renders as `h1` by default. When the page already has an `h1`, set `heading-level` to `2`–`6` so there is only one top-level heading.
- **Slot precedence**: the `default` slot overrides `title`, and the `description` slot overrides the `description` prop; passing either one is enough.
- **Empty title**: when both `title` and the default slot are empty, no heading element is rendered; the description and actions still work on their own.
- **Breadcrumb**: `breadcrumb` only provides the position and ships no navigation semantics. Put `CaomeiBreadcrumb` or another navigation component inside and pass a `label` so screen readers can find the navigation region.
- **Responsive**: the title and description never truncate — at 320px they wrap in full — and the actions wrap according to the available width without horizontal overflow.
- **One per page**: the header expresses the page-level title, so keep a single instance per page.

## Styling

| Variable | Default | Description |
|----------|---------|-------------|
| `--caomei-page-header-gap` | `--caomei-space-3` | Gap between breadcrumb and body, and between heading and actions |
| `--caomei-page-header-heading-gap` | `--caomei-space-1` | Gap between title and description |
| `--caomei-page-header-actions-gap` | `--caomei-space-2` | Gap inside the actions area |
| `--caomei-page-header-title-size` | `--caomei-font-size-lg` | Title font size |
| `--caomei-page-header-description-size` | `--caomei-font-size-md` | Description font size |

<ComponentApi name="page-header" />
