# PullRefresh

Triggers a refresh when the user pulls down at the top of a scrollable container. The component itself is the scroll container: it only takes over the gesture while `scrollTop <= 0` and otherwise leaves native scrolling alone. The refresh state is controlled through `v-model:refreshing`; failure and completion share the same rebound path.

## Basic usage

Put the content inside the component and start the request from `refresh`; set `refreshing` back to `false` when the request settles and the indicator collapses.

<demo
    vue="../examples/pull-refresh/basic.vue"
    ssg="true"
/>

## States and rebound

- **pulling**: below the threshold; the indicator height follows the pointer and snaps back to `idle` on release.
- **release**: the threshold is reached and the text switches to "Release to refresh".
- **refreshing**: entered on release; set `refreshing` to `false` on success or failure and the indicator rebounds with the same animation.
- **Disabled / refreshing**: no new gesture is taken while `disabled` or `refreshing` is true.

## Working with scroll boundaries

- The root is the scroll container; give it a height (`max-height`, `height` or a flex constraint).
- Pulling does not start while `scrollTop > 0`, so normal scrolling is unaffected; `overscroll-behavior-y: contain` keeps the pull from propagating to the page.
- The vertical gesture only reacts downward; swiping up never triggers a refresh.

## Interaction and accessibility

- The indicator is a `role="status"` live region whose text follows the state.
- `CaomeiProgressSpinner` is shown while refreshing; the height transition is disabled under `prefers-reduced-motion`.
- Mouse / trackpad uses the Pointer path and can pull too; keyboard-only users have no pull entry, so provide a refresh button in the page when needed (the component does not swallow ordinary clicks).

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `refreshing` | `boolean` | `false` | Whether refreshing (`v-model:refreshing`) |
| `threshold` | `number` | `60` | Pull distance required to refresh (px) |
| `max` | `number` | `120` | Maximum pull distance (px) |
| `indicatorHeight` | `number` | `48` | Indicator height while refreshing (px) |
| `disabled` | `boolean` | `false` | Disable pulling |
| `pullingText` | `string` | built-in | Text while pulling |
| `releaseText` | `string` | built-in | Text at the threshold |
| `refreshingText` | `string` | built-in | Text while refreshing |

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `refresh` | — | The threshold was reached and the pointer was released |
| `update:refreshing` | `boolean` | Refresh state changed (`v-model:refreshing`) |

## Slots

| Slot | Description |
|------|-------------|
| `default` | Scrollable content |

## Style customization

| Variable | Default | Description |
|----------|---------|-------------|
| `--caomei-pull-refresh-max-height` | `none` | Maximum height of the scroll container; a height on the root also works |

<ComponentApi name="pull-refresh" />
