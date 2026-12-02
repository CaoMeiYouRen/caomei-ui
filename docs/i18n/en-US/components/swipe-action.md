# SwipeAction

Swipe a list row left or right to reveal inline actions such as complete, delete or favorite. The component owns the gesture, open state and action slots; what an action means is up to the consumer. **Keyboard and screen-reader users never depend on gestures** — action buttons stay in the DOM and the focused side opens automatically (pointer-only users still swipe or use an external button).

## Basic usage

Uncontrolled by default: swipe left to reveal the end actions, right for the start actions. `threshold` controls the commit distance; below it the row rebounds.

<demo
    vue="../examples/swipe-action/basic.vue"
    ssg="true"
/>

## Controlled state

Use `v-model:open` to own the state. When both slots are present, `open-side` decides which side an external open lands on; gesture changes are reported through `update:open-side`.

<demo
    vue="../examples/swipe-action/controlled.vue"
    ssg="true"
/>

## Disabled

`disabled` ignores swiping while content and actions stay rendered; disable the action buttons inside the slots when needed.

<demo
    vue="../examples/swipe-action/disabled.vue"
    ssg="true"
/>

## Interaction and accessibility

- **Gesture**: horizontal direction lock; when vertical movement dominates the gesture gives up immediately so the page can scroll. `pointercancel` and axis rejection rebound without changing the open state.
- **Threshold**: decided on release by the final offset; opening from closed needs `threshold`, while an open side closes when the reverse swipe passes it.
- **Controlled**: `v-model:open` is written back by the parent; a bare `:open` without a listener acts as the local initial value per Vue model semantics; the visual state falls back when the parent rejects the write-back.
- **Keyboard fallback**: action buttons always stay in the DOM; focusing an action area opens and prioritizes that side over `open-side`, `Escape` closes it, and clicking the content while open also closes it.
- **Action event**: clicking an action area emits `action` (`side` plus the original event) and closes by default; `auto-close="false"` keeps it open.
- **Accessible names**: each action area is a `role="group"` with the default "Start actions / End actions" labels; `start-label` / `end-label` override them.
- **Touch target**: action button size comes from the slot content; keep it at least 44×44 on mobile.
- **Joined corners**: content and actions meet when open; apply the radius on the **outer wrapper** (the example puts `border-radius` + `overflow: hidden` on the `li` / component root) and keep the content row square, otherwise a seam appears.
- **Text selection**: the root defaults to `user-select: none` so a mouse drag does not select text; set `user-select: text` explicitly on content that should stay selectable.
- **Animation**: open / close uses a `transform` transition of `--caomei-motion-duration-fast` (120ms by default); no transition while dragging, and the final position decides the state on release. On desktop the browser fires an extra `click` after a mouse drag, which the component ignores for 350ms to avoid springing back immediately.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `open` | `boolean` | `false` | Controlled open state (`v-model:open`) |
| `openSide` | `'start' \| 'end'` | — | Side to open externally; defaults to `start` only when the start slot exists, otherwise `end` |
| `threshold` | `number` | `48` | Commit distance in px |
| `actionWidth` | `number` | — | Action area width in px; measured when omitted, falls back to `threshold` |
| `disabled` | `boolean` | `false` | Disable swiping |
| `autoClose` | `boolean` | `true` | Close after an action is clicked |
| `startLabel` | `string` | — | Accessible name of the start action area |
| `endLabel` | `string` | — | Accessible name of the end action area |

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `update:open` | `boolean` | Open state changed (`v-model:open`) |
| `update:openSide` | `'start' \| 'end' \| null` | Active side changed |
| `action` | `{ side, originalEvent }` | An action area was clicked |

## Slots

| Slot | Description |
|------|-------------|
| `default` | Row content |
| `start` | Start actions (revealed by swiping right) |
| `end` | End actions (revealed by swiping left) |

## Style customization

| Variable | Default | Description |
|----------|---------|-------------|
| `--caomei-swipe-action-content-bg` | `--caomei-color-bg` | Content background; match the page background so it covers the actions underneath |

<ComponentApi name="swipe-action" />
