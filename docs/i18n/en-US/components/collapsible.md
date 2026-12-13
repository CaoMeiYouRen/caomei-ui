# Collapsible

Single-panel disclosure: use it when only one region needs to expand and collapse, instead of bringing the multi-panel `Accordion` structure for one panel. Built on Reka UI's `Collapsible` primitive with trigger and content slots.

## Basic usage

Uncontrolled by default: clicking the trigger toggles the panel. Content is unmounted while collapsed (`unmountOnHide` defaults to `true`).

The trigger ships with a bottom divider and a trailing `ChevronDown` indicator (rotated 180° when open), so the region reads as collapsible at a glance; the `#trigger` slot replaces only the title content, while the title container and indicator stay (the indicator contract matches `Accordion`; the bottom divider is this component's own trait). `#trigger` carries the visible title; the component ships no default title text.

<demo
    vue="../examples/collapsible/basic.vue"
    ssg="true"
/>

## Controlled state

Use `v-model:open` to own the state; the component will not expand on its own when the parent does not update.

<demo
    vue="../examples/collapsible/controlled.vue"
    ssg="true"
/>

## Disabled

`disabled` disables the trigger, so neither pointer nor keyboard toggles it.

<demo
    vue="../examples/collapsible/disabled.vue"
    ssg="true"
/>

## Custom trigger and retained content

The `#trigger` slot accepts any content; with `unmount-on-hide="false"` the content stays in the DOM (still `hidden`) while collapsed, which suits keeping scroll position or internal state.

<demo
    vue="../examples/collapsible/custom-trigger.vue"
    ssg="true"
/>

## Interaction and accessibility

- **Open state**: `v-model:open` is controlled. When `open` is explicitly passed, the component only emits `update:open` and never changes it itself; otherwise it keeps the state internally.
- **Keyboard**: the trigger is a native `button`; `Enter` / `Space` toggle it, and a disabled trigger does not respond.
- **Semantics**: the trigger exposes `aria-expanded`, and the content renders `role="region"` with `aria-labelledby` pointing at the trigger id. `aria-controls` is omitted because Reka's content id is empty while closed and keeps a stale id after collapsing.
- **Indicator**: the built-in `ChevronDown` is decorative (`aria-hidden`); state is carried by `aria-expanded`. Under `prefers-reduced-motion` the chevron stops animating (the rotation applies instantly) and the content skips the height animation.
- **Accessible name**: passing `label` gives the root `role="group"` and `aria-label`; a forwarded `role` wins.
- **Unmounting**: `unmountOnHide` defaults to `true`, removing content from the DOM while collapsed; with `false` it stays but is hidden.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `open` | `boolean` | — | Controlled open state (`v-model:open`); kept internally when omitted |
| `disabled` | `boolean` | `false` | Disables the trigger |
| `unmountOnHide` | `boolean` | `true` | Whether to unmount content while collapsed |
| `label` | `string` | — | Accessible name for the root; also grants `role="group"` |

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `update:open` | `boolean` | Emitted when the open state changes |

## Slots

| Slot | Description |
|------|-------------|
| `trigger` | Trigger content (rendered inside a native `button`); carries the visible title, no default title text is provided |
| `default` | Collapsible content |

## Styling

| Variable | Default | Description |
|----------|---------|-------------|
| `--caomei-collapsible-trigger-gap` | `--caomei-space-3` | Gap between the title and the indicator |
| `--caomei-collapsible-title-gap` | `--caomei-space-2` | Gap between items inside the title slot |
| `--caomei-collapsible-trigger-padding-y` | `--caomei-space-3` | Trigger vertical padding |
| `--caomei-collapsible-trigger-padding-x` | `--caomei-space-4` | Trigger horizontal padding |
| `--caomei-collapsible-border` | `--caomei-color-border` | Trigger bottom divider color |
| `--caomei-collapsible-chevron-color` | `--caomei-color-text-muted` | Indicator color |
| `--caomei-collapsible-panel-padding-y` | `--caomei-space-3` | Content vertical padding |
| `--caomei-collapsible-panel-padding-x` | falls back to `--caomei-collapsible-trigger-padding-x` → `--caomei-space-4` | Content horizontal padding; follows the trigger by default so title and content stay left-aligned |

<ComponentApi name="collapsible" />
