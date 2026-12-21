# Dialog

A dialog presents content above the current page for the user to focus on; it wraps Reka UI Dialog.

## Basic usage

Control visibility with `v-model:open`; `title` acts as the accessible name (it may be omitted, in which case the built-in "Dialog" text is used as a visually hidden accessible name); use the `footer` slot for action buttons.

<demo
    vue="../examples/dialog/basic.vue"
    ssg="true"
/>

## Sizes

Switch the size with `size`; supports `sm` / `md` / `lg` (max width 360 / 480 / 640px).

<demo
    vue="../examples/dialog/sizes.vue"
    ssg="true"
/>

## Header and close event

With `showHeader="false"` the whole header (title area and action buttons: close / maximize) is not rendered, which suits fully custom overlays; `title` is then kept only as a visually hidden accessible name. The close button goes away with the header, so provide your own close path (or keep the overlay / Esc close). The `hide` event fires when the dialog goes from open to closed — the overlay, Esc, the close button and an external controlled change all count.

<demo
    vue="../examples/dialog/headerless.vue"
    ssg="true"
/>

## Breakpoint widths

`breakpoints` sets the panel width by viewport max-width: keys are viewport max-widths (px), values are panel widths. When several breakpoints match the **narrowest** wins (regardless of key order); when omitted the `size` preset width applies. The semantics follow [Responsive design](/design/responsive) (`width <=`, Chinese). Entries with an invalid key or value are ignored.

<demo
    vue="../examples/dialog/breakpoints.vue"
    ssg="true"
/>

## Maximize

When `maximizable` is true, the header shows a maximize / restore button that toggles between the default size and a full-viewport state: the maximized panel fills the viewport with square corners, adds `--caomei-safe-area-*` safe-area padding and temporarily ignores the `breakpoints` width rules; closing and reopening, or setting `maximizable` to `false`, restores the default size. The accessible labels default to the built-in "Maximize" / "Restore" text and can be overridden with `maximizeLabel` / `restoreLabel`; `maximize` / `unmaximize` fire only on button toggles, not on silent resets by closing or turning off the prop. With `showHeader="false"` the header is not rendered, so the button is hidden with it.

```vue
<CaomeiDialog v-model:open="visible" title="Article detail" maximizable>
    <!-- content -->
</CaomeiDialog>
```

## Behavior options

`closable` controls the close button. The close button has no visible text, so its built-in tooltip is on by default with `closeLabel` as content (the tooltip never affects the `aria-label` or the close behaviour; to turn tooltips off globally, place `CaomeiTooltipProvider` at the app root and set `disabled`, see [Tooltip](./tooltip.md)). `closeOnOverlay` / `closeOnEsc` control whether clicking the overlay or pressing Esc closes the dialog (while a tooltip is open, the first Esc closes the tooltip and the second closes the dialog, matching the layering of panels inside the dialog); with `modal="false"` there is no overlay, the background stays interactive and the page scroll is not locked (in this case `closeOnOverlay` means clicking outside the dialog).

<demo
    vue="../examples/dialog/behaviors.vue"
    ssg="true"
/>

When part of the content scrolls, the title and close button stay fixed at the top and the body scrolls independently.

### Prevent closing while submitting (recipe)

The component does not provide a built-in `busy` / `submitting` prop; drive the close switches and the submit button from your own `submitting` state:

```vue
<script setup lang="ts">
const open = ref(false)
const submitting = ref(false)

// save is the business save function (placeholder; replace with the real request)
async function submit() {
    if (submitting.value) return
    submitting.value = true
    try {
        await save()
        open.value = false
    } finally {
        submitting.value = false
    }
}
</script>

<template>
    <CaomeiDialog
        v-model:open="open"
        title="Edit project"
        :closable="!submitting"
        :close-on-overlay="!submitting"
        :close-on-esc="!submitting"
    >
        <!-- form -->
        <template #footer>
            <CaomeiButton :loading="submitting" :disabled="submitting" @click="submit">
                Submit
            </CaomeiButton>
        </template>
    </CaomeiDialog>
</template>
```

Binding `closable` / `closeOnOverlay` / `closeOnEsc` to `!submitting` blocks closing via the close button, overlay or Esc while submitting; `loading` / `disabled` on the submit button prevents duplicate submissions. To keep the close button visible while blocking only overlay and Esc, bind just the latter two. There is no `busy` prop today; that API candidate remains in [Backlog §1.1](/plan/backlog) pending multi-downstream confirmation.

## Trigger slot

Besides the controlled `open`, you can pass a trigger element via the `trigger` slot (Reka `as-child`):

```vue
<CaomeiDialog title="Example">
  <template #trigger>
    <CaomeiButton>Open</CaomeiButton>
  </template>
  Content
</CaomeiDialog>
```

## Accessibility and SSR

- Built on Reka UI: `role="dialog"`, focus trapping, Esc to close, background interaction blocked; the title and description are associated via `aria-labelledby` / `aria-describedby` respectively.
- `title` may be omitted: when omitted or with `showHeader="false"` the title (and description) become visually hidden but stay in the DOM, so the accessible name is never empty (it falls back to the built-in "Dialog" text) and no empty attributes are produced.
- Page scroll is locked while a modal is open; Portal content mounts on the client only, and with `open` closed by default there is no extra SSR output, so `ssg` is safe to use on the docs site.

## Nested layers and stacking

Without an explicit `zIndex`, layers are assigned by **open order**: a later-opened Dialog / Drawer / ConfirmDialog gets higher content and overlay layers than an earlier one, and its mask dims the parent — regardless of template order. Anchored overlays inside the outer dialog (Select / DropdownMenu / Tooltip and so on) follow their owning dialog, but stay below the new layer's overlay, so they are dimmed and blocked with the parent.

`zIndex` is an advanced override: use an integer only to pin an instance to a specific level (or step outside the automatic order); the content takes that value and the overlay takes `zIndex - 1`. When several modals are open on first render / SSR, layers follow client mount order.
App-level persistent floating widgets (theme toggle, language switcher, etc.) are not part of the modal stack: automatic layers 2 / 3 use content levels `1101` / `1201`, which cover global widgets placed at literal `1100` / `1200`. For floating widgets that must stay above modals within cumulative layer numbers ≤9, use the `--caomei-z-global` tier (`2000`, see [Design spec §2.5](/design/design-spec); cumulative boundary in §2.5).



Without an explicit `zIndex`, a dialog layers itself automatically: a dialog opened from another dialog gets a higher content and overlay layer, and its mask dims the parent. Anchored overlays inside the outer dialog (Select / DropdownMenu / Tooltip and so on) follow their owning dialog instead of relying on fixed z-index values. Pass `zIndex` when you need full control (content uses that value, the overlay uses `zIndex - 1`).

<demo
    vue="../examples/dialog/nested-layers.vue"
    ssg="true"
/>

## Style customization

| Variable | Default | Description |
| :--- | :--- | :--- |
| `--caomei-dialog-radius` | `--caomei-radius-lg` | panel radius |
| `--caomei-dialog-shadow` | `--caomei-shadow-lg` | panel shadow |
| `--caomei-dialog-width` | per `size` / `breakpoints` | panel width cap (still shrinks on narrow screens) |
| `--caomei-dialog-z-index` / `--caomei-dialog-overlay-z-index` | `1001` / `1000` | content / overlay level; written by automatic layering or the instance `zIndex` |

## Mobile

- On narrow screens (≤640px) the width narrows to `calc(100vw - 2 × space-4)`; tablets keep `min(90vw, 480px)` (the `size` step). The footer wraps when the buttons do not fit.
- Use `breakpoints` to switch widths per viewport (see Behaviour options above). The component never listens to the viewport and never turns full screen by itself.
- For user-toggleable fullscreen pass `maximizable`; for an always-fullscreen or custom layout you can still override `width: 100%`, `max-height: 100dvh`, `border-radius: 0` and handle the safe area; the overlay and scroll lock work the same on narrow screens.

## Migration from PrimeVue

| PrimeVue | This component |
| --- | --- |
| `v-model:visible` | `v-model:open` |
| `header` | `title` (**optional**: when omitted, the built-in "Dialog" text becomes a visually hidden accessible name) |
| `show-header` | `showHeader` (also defaults to `true`; `false` hides the whole header) |
| `breakpoints` | `breakpoints` (keys are viewport max-widths, values are panel widths; the narrowest match wins) |
| `maximizable` | `maximizable` (header maximize / restore button; emits `maximize` / `unmaximize`) |
| `@hide` | `hide` (there is no leave animation here, so the contract is "`open` goes from true to false") |
| `dismissable-mask` / `close-on-escape` | `closeOnOverlay` / `closeOnEsc` |
| `block-scroll` | Not exposed: `modal="true"` already locks page scroll (stricter than PrimeVue's default) |

**Intentional differences**: the breakpoint rules live in a `<style>` element inside the panel and rely on source-order tie-breaking (downstream needs higher specificity or `!important` to override); they also require the consumer's CSP `style-src` to allow inline styles. See [Design spec §7](/design/design-spec) for the rest.

**Not implemented / not exposed**: `draggable` / `position` / `appendTo`, and lifecycle events such as `show` / `after-hide`.

> For the workflow and shared pitfalls see [Migration from PrimeVue](/en-US/guide/primevue-migration).

<ComponentApi name="dialog" />
