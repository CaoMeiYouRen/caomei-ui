# Theming

> This page is the usage entry; see [Theming & styles](/design/theming) for the full token table, preset derivation and contrast rules.

## Quick override

```css
:root {
  --caomei-color-primary: #2563eb;
  --caomei-radius-md: 6px;
}
```

When a brand colour is used as a solid background carrying text / icons, override the matching tone's `-solid` and `-foreground` too (e.g. `primary-solid` / `primary-foreground`).

## Presets and dark mode

- Presets: `data-preset="minimal|caomei|momei|sakura|forest|ink"` on the root element; `minimal` is the default.
- Dark mode: `.dark`, `[data-theme="dark"]`, or `data-scheme="auto"` to follow the system; presets and dark mode must be set on the same element.

## Component-level overrides

Components consume `--caomei-<component>-*` hooks; see each component page's "Style customization" section and [Overriding styles](./overriding-styles.md).

```css
.caomei-button {
  --caomei-button-height: 2.75rem;
}
```

## Related

- [Theming & styles (tokens / presets / contrast)](/design/theming)
- [Overriding styles](./overriding-styles.md)
