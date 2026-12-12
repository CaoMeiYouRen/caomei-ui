---
layout: home

hero:
  name: caomei-ui
  text: Vue 3 Component Library
  tagline: Built on Reka UI, decoupling components from styles with minimal defaults and 100% CSS variable overrides
  actions:
    - theme: brand
      text: Getting Started
      link: /en-US/guide/getting-started
    - theme: alt
      text: Components
      link: /en-US/components/
    - theme: alt
      text: Theming
      link: /design/theming

features:
  - title: Components decoupled from styles
    details: Minimal default styles, fully overridable via CSS variables. No Tailwind.
  - title: Theming and dark mode
    details: CSS variables with semantic tokens; ready-to-use light and dark theme switching.
  - title: Desktop and mobile
    details: A single responsive package covering both desktop and mobile.
  - title: Single repository, single package
    details: Components, styles, resolver and Nuxt module are exposed via subpath exports.
---

<script setup>
import { CaomeiButton } from '@/components/button'
import { CaomeiTag } from '@/components/tag'
</script>

## Install

```sh
pnpm add caomei-ui
```

```ts
import 'caomei-ui/theme.css'
```

## Component preview

<div class="home-preview">
  <CaomeiButton variant="primary">Primary</CaomeiButton>
  <CaomeiButton variant="secondary">Secondary</CaomeiButton>
  <CaomeiTag tone="success">Tag</CaomeiTag>
</div>

## Get started

- [Getting started](/en-US/guide/getting-started): install, style entry and the first component.
- [Components](/en-US/components/): browse 105 components by purpose.
- [Theming & styles](/design/theming): tokens, presets and dark mode.
- [GitHub](https://github.com/CaoMeiYouRen/caomei-ui): source, issues and changelog.

<style scoped>
.home-preview {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 24px 0;
}
</style>
