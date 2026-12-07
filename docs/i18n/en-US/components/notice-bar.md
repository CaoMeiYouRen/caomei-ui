# NoticeBar

A persistent or dismissible short notice inside a page: semantic tone, icon, close and action area. Use `Message` / `Toast` for live feedback; the notice bar is for static information.

## Basic usage

<demo
    vue="../examples/notice-bar/basic.vue"
    ssg="true"
/>

```vue
<template>
    <CaomeiNoticeBar tone="warning" closable>
        Less than 10% disk space left; clean up soon.
        <template #action>
            <CaomeiButton size="sm" variant="ghost">Clean up</CaomeiButton>
        </template>
    </CaomeiNoticeBar>
</template>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tone` | `'neutral' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `'primary'` | Semantic tone; drives icon, border and background |
| `icon` | `boolean` | `true` | Whether to show the semantic icon; the `icon` slot wins |
| `closable` | `boolean` | `false` | Whether to show the close button |
| `closeLabel` | `string` | Locale's "Close" | Accessible name of the close button |
| `label` | `string` | — | Accessible name of the notice bar |
| `open` | `boolean` | `true` | Controlled visibility (`v-model:open`) |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| `close` | — | Close clicked; `open` becomes `false` |

## Slots

| Slot | Description |
| --- | --- |
| `default` | Notice content |
| `icon` | Custom icon, replacing the semantic icon |
| `action` | Trailing action area (button / link) |

## States and boundaries

- `warning` / `danger` render `role="alert"`; the other tones use `role="status"`. For strong announcements, have the content present at mount.
- `open` is controlled: the parent can write `false` to hide or `true` to show again; the close button only emits `close` and never destroys parent data.
- Close / action text reuses existing keys such as `message.close`; no locale namespace was added.
- The bar is not sticky or fixed-width; put it inside `Sticky` or the page shell when it must stick.

## Accessibility

- Close is a native `button` whose name comes from `closeLabel` or the locale's "Close"; `.caomei-hit-target` keeps the hit area at least 24×24.
- The icon area is `aria-hidden="true"`; text and `role` carry the semantics. With an icon-only bar and no text, provide `label`.
- Long text wraps and never marquees; build a scrolling announcement yourself and handle `prefers-reduced-motion`.

## Mobile

- The root is `width: 100%` with symmetric inline padding and follows the container at 320 / 390 / 768.
- The action area and close button are `flex-shrink: 0`, so long content wraps instead of squeezing the buttons.
- Touch density: inside a `data-density="touch"` subtree the font-size token grows, so the close icon scales with it via `1em`; the invisible hit area stays at `--caomei-hit-target-min` (24px) and does not follow the density axis.

<ComponentApi name="notice-bar" />
