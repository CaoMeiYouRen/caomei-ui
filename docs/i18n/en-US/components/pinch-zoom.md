# PinchZoom

A mobile image viewer: pinch to zoom, drag when zoomed, double tap to zoom in / reset, with zoom buttons and a keyboard fallback. It fits attachment previews and product images that need close inspection; the component owns gestures and scale only, not routing, galleries or downloads.

## Basic usage

Pinch with two fingers and drag when zoomed; double tap toggles between `min` and `double-tap-scale`. `min` / `max` bound the scale, out-of-range values are clamped, and the offset settles inside the movable area after a cancel.

<demo
    vue="../examples/pinch-zoom/basic.vue"
    ssg="true"
/>

## Controlled scale

Take over the scale with `v-model:scale`; an out-of-range value written from outside is clamped and written back. The buttons and the `+` / `-` / `0` keys share the same zoom path, which you can reuse for "reset" or "zoom to a given scale" controls.

<demo
    vue="../examples/pinch-zoom/controlled.vue"
    ssg="true"
/>

## Interaction and accessibility

- **Gesture**: only the first two pointers are tracked; a third pointer does not pinch, and lifting one of the original two rebuilds the drag baseline so the scale never jumps.
- **Double tap**: touch double taps are recognized from pointer events; the browser's synthesized `dblclick` is ignored for 500ms so one double tap does not toggle twice.
- **Keyboard fallback**: the gesture area is focusable; `+` / `-` / `0` zoom in, zoom out and reset. Combinations with `Ctrl` / `Cmd` / `Alt` are left to the browser so page zoom is not hijacked.
- **Buttons**: zoom out / reset / zoom in stay accessible and disable at the bounds; the touch target is 40×40.
- **Bounds**: the scale is clamped to `min` / `max`; when zoomed, dragging is limited by the image and stage size and settles into a legal offset on release or cancel.
- **Controlled**: an out-of-range value written through `v-model:scale` is corrected and written back; runtime changes to `min` / `max` re-clamp as well.
- **SSR**: setup never touches `window`; the server renders the image and controls and interaction takes over on the client.
- **Alternative text**: `alt` is forwarded to `<img>`; the gesture area and the three buttons each have their own accessible name, overridable with `label` / `zoom-in-label` / `zoom-out-label` / `reset-label`.

- **Observable attribute**: the root exposes `data-scale` with the current scale (raw number, not rounded) for tests and consumers.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `src` | `string` | — | Image source |
| `alt` | `string` | `''` | Image alternative text |
| `min` | `number` | `1` | Minimum scale (reset value), must not exceed `max` |
| `max` | `number` | `4` | Maximum scale, must not be lower than `min` |
| `scale` | `number` | `1` | Current scale (`v-model:scale`) |
| `doubleTapScale` | `number` | `2` | Scale toggled by double tap |
| `disabled` | `boolean` | `false` | Disable gestures and controls |
| `label` | `string` | — | Accessible name of the gesture area |
| `zoomInLabel` | `string` | — | Accessible name of the zoom-in button |
| `zoomOutLabel` | `string` | — | Accessible name of the zoom-out button |
| `resetLabel` | `string` | — | Accessible name of the reset button |

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `update:scale` | `number` | Scale change (`v-model:scale`) |

## Exposed methods

| Method | Description |
|--------|-------------|
| `reset()` | Reset to `min` and clear the offset |
| `zoomBy(factor)` | Zoom by a factor (clamped to `min` / `max`) |

## Styling

| Variable | Default | Description |
|----------|---------|-------------|
| `--caomei-pinch-zoom-height` | `320px` | Gesture area height |
| `--caomei-pinch-zoom-max-width` | `100%` | Maximum width of the root |

<ComponentApi name="pinch-zoom" />
