# Toast

A toast gives brief feedback on a user action; it wraps Reka UI Toast and provides a service-style `useToast()` API. Toasts live in an accessible viewport region and support auto-dismiss, swipe-to-dismiss, action buttons and semantic tones.

## Basic usage

Place `<CaomeiToastProvider>` once at the app root; **descendant components** then get the service via `useToast()`.

<demo
    vue="../examples/toast/basic.vue"
    ssg="true"
/>

`show()` accepts a string or a config object and returns the toast `id`.

```vue
<!-- App.vue: mount the Provider at the root -->
<script setup lang="ts">
import { CaomeiToastProvider } from 'caomei-ui'
</script>

<template>
  <CaomeiToastProvider>
    <RouterView />
  </CaomeiToastProvider>
</template>
```

```vue
<!-- Any descendant component: get the service -->
<script setup lang="ts">
import { useToast } from 'caomei-ui'

const toast = useToast()

function save(): void {
  toast.show('Action completed')
  toast.show({ title: 'Saved', description: 'Changes have been synced to the server.' })
}
</script>

<template>
  <button @click="save">Save</button>
</template>
```

> Component styles ship with the package; the base layer is injected by the resolver or the `caomei-ui/nuxt` module (both on by default), otherwise the toast and viewport lack base styles.
>
> `useToast()` must be called in a descendant of `CaomeiToastProvider`. Calling it at the same level as the Provider throws a clear error; the docs examples get their context from the Provider at the layout root.

## Tones

Use the `info` / `success` / `warning` / `danger` shortcuts to set a semantic tone (neutral, success, warning, danger colors respectively); you can also set it explicitly with `show({ tone })`.

<demo
    vue="../examples/toast/tones.vue"
    ssg="true"
/>

## Position

`position` controls the viewport docking position and supports `top-left` / `top-center` / `top-right` / `bottom-left` / `bottom-center` / `bottom-right`, defaulting to `top-right`. Nested Providers can override the position locally.

<demo
    vue="../examples/toast/position.vue"
    ssg="true"
/>

## Deduplicating repeated toasts (recipe)

`useToast` provides no built-in `dedupeKey` / `update`; keep short-lived state in the caller (for example, show the same error at most once per 300 ms), and manage existing toasts with `dismiss(id)` / `clear()`:

```ts
const toast = useToast()
const recent = new Map<string, number>()

function notifyError(message: string): string | undefined {
    const now = Date.now()
    for (const [key, shownAt] of recent) {
        if (now - shownAt >= 300) recent.delete(key)
    }
    if (recent.has(message)) return undefined
    recent.set(message, now)
    return toast.danger({ title: 'Request failed', description: message, duration: 6000 })
}
```

To update the same toast, keep the returned `id`, call `toast.dismiss(id)` and show a new one (there is no built-in `update`); the `dedupeKey` / `update` API candidate remains in [Backlog §1.1](/plan/backlog) pending multi-downstream confirmation.

## Actions and duration

Common config object options:

| Option | Type | Default | Description |
|------|------|------|------|
| `title` | `string` | — | Title |
| `description` | `string` | — | Description text |
| `tone` | `'neutral' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `'neutral'` | Tone |
| `type` | `'foreground' \| 'background'` | `'foreground'` | Screen-reader announcement priority |
| `duration` | `number` | the Provider's `duration` | Display duration (ms); `<= 0` or `Infinity` means no auto-dismiss |
| `closable` | `boolean` | `true` | Whether to show the close button |
| `action` | `{ label, altText?, onClick? }` | — | Action button; dismisses after click |

<demo
    vue="../examples/toast/action.vue"
    ssg="true"
/>

`dismiss(id)` closes a specific toast, `clear()` closes all toasts. When `max` (default 5) is exceeded the oldest toast is dropped; lowering `max` immediately trims the existing queue.

```ts
const id = toast.warning({ title: 'File deleted', action: { label: 'Undo', onClick: undo } })
toast.dismiss(id)
toast.clear()
```

Provide at least one of `title` and `description`, otherwise an empty-shell toast is rendered.

## Style customization

Toast styles are based on CSS variables and kept low-specificity for easy overriding:

| Variable | Default | Description |
|------|------|------|
| `--caomei-toast-offset` | `--caomei-space-4` | Distance from the viewport to the screen edge |
| `--caomei-toast-width` | `min(24rem, 100% - 2 * offset)` | Viewport width |
| `--caomei-toast-z-index` | `1100` | Viewport stacking level |
| `--caomei-toast-accent` | by tone (`neutral` or no tone class falls back to `--caomei-color-text-muted`) | Shared by the left accent bar and the icon; overridable per tone class |
| `--caomei-toast-primary-bg` | `--caomei-color-bg-elevated` | Item background for the primary tone |
| `--caomei-toast-primary-border` | `--caomei-color-border` | Outer border colour for the primary tone (excludes the left accent) |
| `--caomei-toast-primary-text` | `--caomei-color-text` | Root text colour for the primary tone (title and inherited text) |
| `--caomei-toast-primary-shadow` | `--caomei-shadow-md` | Item shadow for the primary tone |
| `--caomei-toast-success-bg` | `--caomei-color-bg-elevated` | Item background for the success tone |
| `--caomei-toast-success-border` | `--caomei-color-border` | Outer border colour for the success tone (excludes the left accent) |
| `--caomei-toast-success-text` | `--caomei-color-text` | Root text colour for the success tone (title and inherited text) |
| `--caomei-toast-success-shadow` | `--caomei-shadow-md` | Item shadow for the success tone |
| `--caomei-toast-warning-bg` | `--caomei-color-bg-elevated` | Item background for the warning tone |
| `--caomei-toast-warning-border` | `--caomei-color-border` | Outer border colour for the warning tone (excludes the left accent) |
| `--caomei-toast-warning-text` | `--caomei-color-text` | Root text colour for the warning tone (title and inherited text) |
| `--caomei-toast-warning-shadow` | `--caomei-shadow-md` | Item shadow for the warning tone |
| `--caomei-toast-danger-bg` | `--caomei-color-bg-elevated` | Item background for the danger tone |
| `--caomei-toast-danger-border` | `--caomei-color-border` | Outer border colour for the danger tone (excludes the left accent) |
| `--caomei-toast-danger-text` | `--caomei-color-text` | Root text colour for the danger tone (title and inherited text) |
| `--caomei-toast-danger-shadow` | `--caomei-shadow-md` | Item shadow for the danger tone |

- `neutral` has no dedicated variables and uses `--caomei-color-bg-elevated` / `--caomei-color-border` / `--caomei-color-text` / `--caomei-shadow-md`.
- `-text` only affects the item's root text (title and inherited text); the description always uses `--caomei-color-text-muted` and the action button uses `--caomei-color-primary-text`, so neither is controlled by this variable.
- `-border` accepts a **colour only** (applies to the three outer borders); the left accent is always controlled by `--caomei-toast-accent`, as is the icon colour.
- Every default falls back to the global token, so the look is unchanged until you override a variable.

```css
.caomei-toast-viewport {
    --caomei-toast-offset: 24px;
}

.caomei-toast--success {
    --caomei-toast-accent: #16a34a;
}

/* Per-tone overrides: set them on any ancestor of the Provider (variables inherit through it into the item) */
.theme-brand {
    --caomei-toast-success-bg: #ecfdf3;
    --caomei-toast-success-border: #12b76a;
    --caomei-toast-success-text: #05603a;
    --caomei-toast-success-shadow: 0 4px 12px rgb(5 96 58 / 12%);
}
```

## Accessibility and SSR

- The viewport is a `role="region"` accessible area and supports `F8` to focus; its accessible name resolves as `viewportLabel` > forwarded `aria-label` > the current locale text. Each toast's `label` and the close button's text come from the current locale and can be overridden via props.
- `foreground` toasts (default) are announced as `assertive`; `background` toasts as `polite`.
- The Provider's toast queue and auto-increment sequence are created per instance and not shared at module level, so no state leaks across requests during SSR; the viewport has no visible content until a toast is enqueued.

## Mobile

- At 320 / 390 / 768 the same: the container is `position: fixed` with width `min(24rem, 100% − 2 × offset)`, narrowing to the viewport on small screens (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- Its max height is `100vh − 2 × offset`, switching to `100dvh` minus the safe areas under `@supports (height: 100dvh)` so the address bar does not make it jump; the body scrolls inside the container when it overflows.
- Known boundary: the three widths were not measured individually.

### Adjusting the dock position on narrow screens (recipe)

A fixed `position` does not automatically avoid a bottom input area or floating action button; to move toasts to the top-left on mobile, add an app class to the Provider (the class lands on the toast viewport), override the offset / width inside a media query, and reuse the safe-area tokens plus `column-reverse` to keep the top-docked stacking order:

```vue
<CaomeiToastProvider class="app-toasts">
    <!-- app -->
</CaomeiToastProvider>
```

```css
@media (max-width: 900px) {
    .app-toasts {
        --caomei-toast-offset: 12px;
    }

    .app-toasts.caomei-toast-viewport--bottom-right {
        --caomei-toast-width: min(20rem, calc(100vw - 84px)); /* 84px reserves the right-side controls plus left offset; adjust per page */
        top: calc(var(--caomei-toast-offset, 12px) + var(--caomei-safe-area-top, 0px));
        right: auto;
        bottom: auto;
        left: calc(var(--caomei-toast-offset, 12px) + var(--caomei-safe-area-left, 0px));
        flex-direction: column-reverse;
    }
}
```

This changes only the viewport landing position and width without altering the `position` option semantics; if toasts must always avoid a fixed area, choose a non-overlapping `position` (such as `top-left` / `top-center`) or use a nested Provider to override the position for that region.

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `<Toast />` | `<CaomeiToastProvider>` (place once at the app root) |
| `useToast().add({ ... })` | `useToast().show({ ... })`; also `info` / `success` / `warning` / `danger` and `dismiss(id)` / `clear()` |
| `severity` | `tone` (`success` → `success`, `info` → `primary`, `warn` → `warning`, `error` → `danger`, `secondary` / `contrast` → `neutral`) |
| `summary` / `detail` | `title` / `description` |
| `life` | `duration` (ms; provider default `5000`, overridable per toast) |
| `closable` | `closable` |
| `<Toast position>` / `group` | `position` is provider-level, not per toast; `group` (multiple instances) is not implemented |
| `styleClass` / `contentStyleClass` / `breakpoints` | Not implemented |

**New here**: `action` (inline action button) and `type` (`foreground` / `background`); provider-level `max` / `hotkey` / `swipeThreshold` / `disableSwipe`.

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

<ComponentApi name="toast" />
