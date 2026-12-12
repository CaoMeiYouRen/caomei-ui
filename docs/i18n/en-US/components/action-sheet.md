# ActionSheet

The action sheet slides up from the bottom to present a set of context actions. It is composed from [Drawer](./drawer) with `position="bottom"` and adds no new primitive.

## Basic usage

`v-model:open` controls visibility; `groups` renders grouped items, with a cancel item pinned at the bottom.

<demo
    vue="../examples/action-sheet/basic.vue"
    ssg="true"
/>

## Groups and destructive items

Each group may carry a `label`; items accept `value` / `description` / `danger` / `disabled`. Use `danger` for irreversible actions such as delete: it renders in the danger colour and the description states the consequence.

## Height tiers

`size` selects a fixed height tier: `sm` / `md` / `lg` map to 320 / 420 / 560px, defaulting to `md`; every tier is clamped by `min(90dvh, …)`. For a height outside the tiers use `height` (numbers are px, strings pass through, e.g. `'60vh'`), which overrides `size`:

<demo
    vue="../examples/action-sheet/heights.vue"
    ssg="true"
/>

- Height is a **cap, not content-driven**: a short sheet still occupies the tier height and leaves the spare space in the body.
- When items overflow, the body scrolls vertically and the cancel item stays visible; bottom padding keeps adding the safe-area token.
- `height` only changes the cap; it does not bypass `min(90dvh, …)`, safe areas, or the visual-viewport shrink when the keyboard opens.
- Precedence: `height` > `size` > default `md`.

## Selection and closing

- Selecting an item emits `select(value, item)`; `closeOnSelect` defaults to `true`, closing after selection.
- The cancel label comes from `cancelLabel`, defaulting to the locale's "Cancel"; clicking emits `cancel` and closes.
- The default slot replaces the whole content area (and `groups` is then ignored).

## Focus and scrolling

- Focus moves into the panel on open and returns to the previously focused element on close (guaranteed by the underlying dialog semantics).
- The panel height is capped at `min(90dvh, 420px)` by default (`md`; see "Height tiers" for other tiers and custom heights); when items overflow, the body scrolls vertically while the cancel item stays visible.

## Accessibility

- The panel renders with modal dialog semantics; without a visible title it still uses the locale's "Action panel" text as its accessible name.
- Items and the cancel action are native `button` elements; disabled items use the native `disabled` attribute.
- Focus returns to the trigger after closing; Esc and overlay-click behaviour follow Drawer.

## Style customization

| Variable | Default | Description |
| --- | --- | --- |
| `--caomei-action-sheet-group-gap` | `--caomei-space-3` | Gap between groups |
| `--caomei-action-sheet-item-bg` | `--caomei-color-bg-elevated` | Item group background |
| `--caomei-action-sheet-item-min-height` | `control-height-lg + space-1` | Item / cancel height floor |
| `--caomei-action-sheet-divider` | `--caomei-color-border` | Item divider |
| `--caomei-action-sheet-radius` | `--caomei-radius-md` | Group / cancel corner radius |
| `--caomei-action-sheet-cancel-bg` | `--caomei-color-bg-elevated` | Cancel background |
| `--caomei-action-sheet-cancel-border` | `--caomei-color-border` | Cancel border |

> The table lists common override hooks, not every variable; other `--caomei-action-sheet-*` variables can be overridden too.

## Mobile

- At 320 / 390 / 768 the same: the panel is a Drawer with `position="bottom"`, its height is `min(90dvh, 420px)`, and the body scrolls vertically when the items overflow (see "Focus and scrolling" above).
- The bottom panel stays inside the viewport and adds the safe-area offsets, so landscape and notched devices are not covered by the gesture area; the cancel item stays visible.
- Item min-height uses `--caomei-action-sheet-item-min-height` (falling back to `--caomei-control-height-lg` + `space-1`) and the item type size uses `--caomei-font-size-md` (the group title uses `sm`); with `data-density="touch"` both grow (see the [mobile guide](/en-US/guide/mobile#touch-density-axis-and-size-overrides)); per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness).

<ComponentApi name="action-sheet" />
