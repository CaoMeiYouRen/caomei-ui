# NotificationPanel

A bell trigger with a notification list (unread / read), an empty state and a "mark all read" action. All copy comes from props — the component ships no business text — and the read state works both controlled and uncontrolled.

## Basic usage

`items` supplies the entries and `read-ids` is the controlled read set; clicking an unread entry or "mark all read" only emits events, leaving the write-back to the parent.

<demo
    vue="../examples/notification-panel/basic.vue"
    ssg="true"
/>

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `items` | `NotificationPanelItem[]` | `[]` | Notification entries; `read` marks an entry as read initially |
| `readIds` | `string[]` | — | Controlled read ids (`v-model:read-ids`); passing it makes the state controlled and is merged with each entry's `read` |
| `open` | `boolean` | — | Controlled open state (`v-model:open`) |
| `label` | `string` | `''` | Accessible name for the trigger; falls back to `title` |
| `title` | `string` | `''` | Panel heading text; the panel's accessible name is tied to the trigger |
| `emptyText` | `string` | `''` | Empty-state text; with no entries and no text the list area is not rendered |
| `markAllLabel` | `string` | `''` | "Mark all read" label; the button is not rendered when omitted or nothing is unread |

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `update:read-ids` | `string[]` | Read set changed; the parent must write it back when controlled |
| `update:open` | `boolean` | Open state changed |
| `read` | `string` | One entry marked read; payload is the entry id |
| `read-all` | — | All entries marked read |

## Interaction and accessibility

- **Accessible name**: the trigger combines visually hidden text with the visible unread count (e.g. "Notifications: 3"); the count is hidden when nothing is unread. Reka Popover ties the panel to the trigger (`aria-labelledby`), so the panel's accessible name is the trigger's; `title` is only the heading text.
- **Open state**: controlled via `v-model:open`, kept internally when omitted. Clicking the trigger again, pressing `Escape` or clicking outside closes it.
- **Read state**: an entry counts as read when `item.read === true` or its id is in `read-ids`; the unread count merges both sources.
- **Mark all read**: writes back the ids of the current `items`. With paging or incremental loading, merge the existing set in your handler.
- **Keyboard and screen readers**: the trigger, entries and "mark all read" are native `button`s; entries are focusable and activate with Enter.
- **Screen-reader limit**: unread / read is conveyed only by font weight and the dot, which is hidden from assistive tech; the component ships no status copy — surface the state in the entry text when it must be announced.
- **Empty state**: with no entries only `emptyText` renders — no empty list and no "mark all read".

## Styling

| Variable | Default | Description |
|----------|---------|-------------|
| `--caomei-notification-panel-z-index` | `--caomei-z-dropdown` | Panel stacking level |

<ComponentApi name="notification-panel" />
