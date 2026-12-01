# InfiniteScroll

Loads the next page automatically when the list reaches the bottom. The component watches a 1px sentinel with `IntersectionObserver` and does not own the scroll container; `loading` / `finished` / `error` are controlled by the consumer, and a retry entry appears on failure.

## Basic usage

`load` is emitted when the sentinel enters the viewport (200px early by default) and loading is possible; update `loading` and `finished` when the request settles.

<demo
    vue="../examples/infinite-scroll/basic.vue"
    ssg="true"
/>

## State machine

- **idle**: waiting for the sentinel; entering emits `load`.
- **loading**: no repeated emission; when the state returns to idle the sentinel is observed again, so a still-visible sentinel can load more.
- **finished**: no more emissions; shows "No more items".
- **error**: shows the error text and a retry button; clicking emits `retry` so the consumer can clear the error and continue.

## Boundary with virtual lists

- The component only produces the "reached the bottom" signal; it does **not render or recycle list items**. For large lists, put a virtualized container such as `DataView` / `TreeVirtualizer` inside and place the sentinel after its scrolling content.
- Pass a custom scroll root (for example an in-page scroll panel) through `root`; the viewport is the default.
- `rootMargin` controls the lead distance; a short list intersects immediately, so consumers should decide whether the first load is meaningful.

## Interaction and accessibility

- The sentinel is `aria-hidden="true"` and stays out of the accessibility tree.
- `CaomeiProgressSpinner` is shown while loading; status text follows the built-in locale.
- The retry entry is a native button and works from the keyboard.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `loading` | `boolean` | `false` | Whether loading |
| `finished` | `boolean` | `false` | Whether everything is loaded |
| `error` | `boolean` | `false` | Whether loading failed |
| `disabled` | `boolean` | `false` | Disable automatic loading |
| `rootMargin` | `string` | `0px 0px 200px 0px` | Sentinel lead distance |
| `root` | `HTMLElement \| null` | `null` | Custom scroll root; viewport by default |
| `loadingText` | `string` | built-in | Loading text |
| `finishedText` | `string` | built-in | Finished text |
| `errorText` | `string` | built-in | Error text |
| `retryText` | `string` | built-in | Retry entry text |

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `load` | — | The sentinel entered the viewport and loading is possible |
| `retry` | — | The retry entry in the error state was clicked |

## Slots

| Slot | Description |
|------|-------------|
| `default` | List content (before the sentinel) |
| `loading` | Custom loading area |
| `finished` | Custom finished area |
| `error` | Custom error area |

## Style customization

| Variable | Default | Description |
|----------|---------|-------------|
| `--caomei-infinite-scroll-status-height` | `0` | Minimum height of the status area; set it for a fixed placeholder |

<ComponentApi name="infinite-scroll" />
