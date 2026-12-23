<h1 align="center">caomei-ui</h1>
<p>
  <img alt="Version" src="https://img.shields.io/github/package-json/v/CaoMeiYouRen/caomei-ui.svg" />
  <a href="https://app.codecov.io/gh/CaoMeiYouRen/caomei-ui" target="_blank">
    <img alt="Codecov" src="https://img.shields.io/codecov/c/github/CaoMeiYouRen/caomei-ui">
  </a>
  <a href="https://github.com/CaoMeiYouRen/caomei-ui/actions?query=workflow%3ATest" target="_blank">
    <img alt="GitHub Workflow Status" src="https://img.shields.io/github/actions/workflow/status/CaoMeiYouRen/caomei-ui/test.yml?branch=master">
  </a>
  <a href="http://ui.cmyr.dev/" target="_blank">
    <img alt="Documentation" src="https://img.shields.io/badge/documentation-yes-brightgreen.svg" />
  </a>
  <img src="https://img.shields.io/badge/node-%5E22.13.0%20%7C%7C%20%3E%3D24-blue.svg" />
  <a href="https://github.com/CaoMeiYouRen/caomei-ui/blob/master/LICENSE" target="_blank">
    <img alt="License: MIT" src="https://img.shields.io/github/license/CaoMeiYouRen/caomei-ui?color=yellow" />
  </a>
</p>

> A Vue 3 component library built on [Reka UI](https://reka-ui.com/). Components and styles are decoupled, minimal by default (the `minimal` preset) and fully overridable with CSS variables; theming and dark mode work out of the box, and one set of components serves desktop and mobile.

[中文](./README.md) | [English](./README.en-US.md) | [Documentation](http://ui.cmyr.dev/) | [Changelog](./CHANGELOG.md)

## Install

```sh
pnpm add caomei-ui
```

```ts
import 'caomei-ui/theme.css'
import { CaomeiButton } from 'caomei-ui'
```

```vue
<template>
  <CaomeiButton variant="primary">Button</CaomeiButton>
</template>
```

- Node.js `^22.13.0 || >=24` (see `engines` in the root `package.json`); pnpm is preferred.
- Vue 3.5+ is a peer dependency and must be installed by your project; see [Versioning & Compatibility](./docs/guide/version-policy.md).

> Current version is `1.9.0`; the style entry is `caomei-ui/theme.css`.
- Optional peers for the rich-text editor and chart components are documented on their component pages; a missing peer never blocks the build.

## Features

- **Components decoupled from styles**: minimal defaults, fully overridable with `--caomei-*` CSS variables. No Tailwind / UnoCSS.
- **Theming and dark mode**: semantic tokens with six presets (`minimal` by default), `.dark` / `[data-theme="dark"]` and system following.
- **Desktop and mobile**: a single responsive package, no separate mobile bundle.
- **17 built-in locales**: `zh-CN` / `en-US` are pre-registered and the rest load on demand; see [Built-in text and locales](./docs/i18n/en-US/components/locale.md).
- **Single repository, single package**: components, styles, resolver and Nuxt module via subpath exports.
- **Accessible**: Reka UI supplies ARIA, keyboard navigation and focus management.

## Usage

### On-demand import (recommended)

```ts
import Components from 'unplugin-vue-components/vite'
import { CaomeiUiResolver } from 'caomei-ui/resolver'

export default defineConfig({
  plugins: [Components({ resolvers: [CaomeiUiResolver()] })],
})
```

The resolver injects the base layer (tokens / dark mode / presets) automatically; import it manually with `import 'caomei-ui/theme.css'` when needed.

### Nuxt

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

Components, composables and styles are wired automatically; see [Architecture §5](./docs/design/architecture.md).

### Theming

```css
:root {
  --caomei-color-primary: #2563eb;
  --caomei-radius-md: 6px;
}
```

When a brand colour is used as a solid background carrying text, override the matching tone's `-solid` / `-foreground` too; see [Theming & styles](./docs/design/theming.md).

## Development

```sh
pnpm install        # install dependencies
pnpm dev            # start the playground
pnpm test           # unit tests (Vitest)
pnpm test:e2e       # E2E (Playwright)
pnpm verify         # full quality gates
pnpm docs:dev       # docs site
```

## Documentation

- [Getting started](./docs/guide/getting-started.md)
- [Components](./docs/components/index.md)
- [Theming & styles](./docs/design/theming.md)
- [Versioning & compatibility](./docs/guide/version-policy.md)
- [Changelog](./CHANGELOG.md)

## Contributing and license

Contributions, questions and feature requests are welcome. Read [CONTRIBUTING](./CONTRIBUTING.md) and the [development standard](./docs/standards/development.md) before opening a PR.

If this project helps you, a ⭐️ is appreciated, or support it via [Afdian](https://afdian.com/@CaoMeiYouRen).

Copyright © 2026 [CaoMeiYouRen](https://github.com/CaoMeiYouRen). [MIT](./LICENSE) licensed.
