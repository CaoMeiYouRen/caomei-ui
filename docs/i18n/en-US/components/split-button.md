# SplitButton

A split button pairs a main button with a dropdown button: the main button triggers the default action, while the dropdown reveals a set of secondary actions. Built in-house by composing `CaomeiButton` and `CaomeiDropdownMenu`.

## Basic usage

The main button emits `click`; the dropdown menu is described by `model`, and each item runs its `command` callback. Put the main button's visible text in the default slot and its icon in the `#icon` slot; `label` is the main button's **invisible accessible name** (maps to `aria-label`, for icon-only usage), and `menuLabel` does the same for the menu button.

<demo
    vue="../examples/split-button/basic.vue"
    ssg="true"
/>

## Appearance and states

The main and menu buttons share `variant` / `tone` / `size` / `rounded`; the menu button shows only an icon and keeps a built-in accessible name. `disabled` disables both buttons, while `loading` only puts the main button into the loading state (the dropdown stays usable).

<demo
    vue="../examples/split-button/options.vue"
    ssg="true"
/>

## Menu data

`model` is an array of menu items; each item supports:

| Field | Description |
| --- | --- |
| `label` | Menu item text |
| `icon` | Menu item icon; pass a `@lucide/vue` icon component |
| `command` | Selection callback receiving `{ item, originalEvent }` |
| `disabled` | Whether the item is disabled |
| `separator` | Render as a separator (other fields are ignored) |

The menu side is controlled by `menuSide` (default `bottom`) and `menuAlign` (default `end`).

> The root element is a `CaomeiButtonGroup` (reusing its two-button splice rules); attributes such as `class` / `style` / `id` fall through to that container. ButtonGroup-specific props such as `orientation` are not part of the SplitButton API; do not pass them.

## Accessibility

- The main button's accessible name resolves as `label` > forwarded `aria-label` (there is no built-in fallback text); the menu button's built-in accessible name ("More actions") is overridable via `menuLabel`.
- The menu button exposes `aria-haspopup="menu"` and `aria-expanded`, and the menu supports arrow-key navigation and Esc to close (provided by Reka DropdownMenu).

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `label` (visible text of the main button) | Default slot (visible text); here `label` is always a **visually hidden accessible name** |
| `model` (`MenuItem[]`) | `model` (`label` / `icon` / `command` / `disabled`, plus `separator`; pass `icon` as an `@lucide/vue` component) |
| `icon` (string icon class) | `#icon` slot |
| `severity` | `tone` |
| `text` / `outlined` | `variant="ghost"` / `variant="secondary"` |
| `size` (`small` / `large`) | `size` (`sm` / `lg`) |
| `rounded` | `rounded` |

**Not implemented / not exposed**: `MenuItem.items` submenus, `url` / `target` navigation, `menuButtonIcon` / `dropdownIcon` (fixed menu-button icon), `menuButtonProps` / `buttonProps` (use root attributes and the `#icon` slot instead), `raised` / `plain`, `appendTo` / `baseZIndex` / `autoZIndex` (the panel is portalled with fixed layering), `fluid` (content width). The implementation is home-grown (Button + DropdownMenu); `menuLabel` / `menuSide` / `menuAlign` control the menu.

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

## Mobile

- At 320 / 390 / 768 the members scroll horizontally inside the group (up to 1024px), while the desktop tier stays on one line without scrolling; members neither wrap nor get cropped (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- It shares the joined layout of `CaomeiButtonGroup`: wrapping would break the joined borders and radii, so overflow becomes reachable by scrolling.
- Known boundary: 769–1023 is an md-tier gap where the in-group scroll also applies.

<ComponentApi name="split-button" />
