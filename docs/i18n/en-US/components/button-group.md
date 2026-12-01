# ButtonGroup

A button group joins multiple buttons into a single control: adjacent borders are merged and inner corner radii removed, commonly used for a set of closely related actions.

## Basic usage

<demo
    vue="../examples/button-group/basic.vue"
    ssg="true"
/>

## Icons and vertical group

`orientation="vertical"` stacks the buttons vertically:

<demo
    vue="../examples/button-group/variants.vue"
    ssg="true"
/>

## Border joining rules

- Members are joined in DOM order: the first keeps the start-side radius, the last keeps the end-side radius, and middle members are squared.
- The inner border of every non-last member is removed to avoid a 2px double line; the focused member is lifted above neighbouring buttons.
- Members keep their own content width (the `inline-flex` container shrinks to fit).

## Accessibility

- The container is layout-only and does not change members' semantics, focus order or ARIA attributes.
- For icon-only buttons, provide an accessible name (for example `Button`'s `label`).

## Style customization

A button group exposes no group-level radius variable: the outer corners follow each member's own radius (default `--caomei-radius-md`, or `--caomei-radius-full` for a `rounded` Button). The group only removes inner corners and borders.

## Migration from PrimeVue

PrimeVue's `ButtonGroup` and this component are both **concatenation containers** (PrimeVue's props are only `dt` / `pt` / `ptOptions` / `unstyled`, with no functional props; this component additionally has the layout prop `orientation`); the members are ordinary buttons:

| PrimeVue | This component |
| --- | --- |
| `<ButtonGroup>` | `<CaomeiButtonGroup>` (also a prop-less concatenation container) |
| `<Button>` members | `CaomeiButton`; the concatenation rules strip inner corners and borders by each member's root element |
| — | `orientation` (`horizontal` / `vertical`) is new here; PrimeVue has no vertical grouping |
| `pt` / `dt` / `ptOptions` / `unstyled` | Not implemented / not exposed (the theme passthrough mechanism is not exposed; style through CSS variables and class names) |

> To migrate, add the `Caomei` prefix to `<ButtonGroup>` and its `<Button>` members; `pt` / `dt` / `unstyled` have no equivalent, so use CSS variables for theming.

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

## Mobile

- At 320 / 390 / 768 the members scroll horizontally inside the group rather than being cropped or squeezed; the scroll applies up to 1024px, while the desktop tier stays on one line without scrolling (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- The group never wraps: wrapping would break the joined borders and radii, so overflow becomes reachable by scrolling instead; a Toolbar is what wraps the whole group.
- Known boundary: 769–1023 is an md-tier gap where the in-group scroll also applies.

<ComponentApi name="button-group" />
