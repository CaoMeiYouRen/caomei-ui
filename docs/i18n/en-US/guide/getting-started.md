<script setup>
import { useData } from 'vitepress'

const { theme } = useData()
</script>

# Getting Started

## Install

```bash
pnpm add caomei-ui
```

> Current version **v{{ theme.version }}**; the style entry is `caomei-ui/theme.css`. See [Versioning & Compatibility](./version-policy.md) for the compatibility policy.

Vue 3.5+ is a peer dependency and must be installed by your project (see `peerDependencies.vue` in `package.json` for the lower bound).

## Import styles

Component styles ship with the package (bundlers keep only the components you use), but the **base layer (tokens / dark mode / brand presets) must be provided explicitly**:

```ts
import 'caomei-ui/theme.css'
```

With the on-demand resolver (`CaomeiUiResolver`) or the Nuxt module the base layer is injected automatically.

## Basic usage

```vue
<script setup lang="ts">
import { CaomeiButton } from 'caomei-ui'
</script>

<template>
  <CaomeiButton variant="primary">Button</CaomeiButton>
</template>
```

## Nuxt

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['caomei-ui/nuxt'],
  caomeiUI: {
    prefix: 'Caomei',
    darkMode: 'class',
    injectStyles: true,
    theme: { primary: '#2563eb' },
  },
})
```

Components and composables (`useTheme` / `useToast` / `useConfirm` / `useLocale` / `provideLocale`) are auto-imported and styles are injected by default; see [Architecture §5](/design/architecture) for options and dark-mode strategy.

The module is built on `@nuxt/kit` (an **optional peer**): Nuxt 4 apps already ship it, non-Nuxt consumers never install it.

## On-demand import outside Nuxt

```ts
import Components from 'unplugin-vue-components/vite'
import { CaomeiUiResolver } from 'caomei-ui/resolver'

export default defineConfig({
  plugins: [Components({ resolvers: [CaomeiUiResolver()] })],
})
```

## Theming

Override CSS variables:

```css
:root {
  --caomei-color-primary: #2563eb;
  --caomei-radius-md: 6px;
}
```

When a brand colour is used as a solid background carrying text / icons, override the matching tone's `-solid` and `-foreground` too; see [Theming & styles](/design/theming).

## Next steps

- [Components](/en-US/components/)
- [Theming & styles](/design/theming)
- [Mobile & responsive](./mobile.md)
- [GitHub](https://github.com/CaoMeiYouRen/caomei-ui)
