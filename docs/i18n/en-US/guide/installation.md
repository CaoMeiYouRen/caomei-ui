# Installation & dependencies

## Install

```sh
pnpm add caomei-ui
```

Vue 3.5+ is a peer dependency and must be installed by your project (see `peerDependencies.vue` in the root `package.json`); Node.js `^22.13.0 || >=24` (see `engines` in the root `package.json`), pnpm preferred.

## Style entry

Component styles ship with the package; the base layer (tokens / dark mode / presets) must be provided explicitly:

```ts
import 'caomei-ui/theme.css'
```

`CaomeiUiResolver` or the Nuxt module injects it automatically.

## Optional peers

Some components have optional peers; a missing peer never blocks the build, but browser usage requires the consumer to import the kernel and its stylesheet and pass it through `kernel`:

- `CaomeiRichTextEditor` → `md-editor-v3`
- `CaomeiChart` → `vue-echarts` + `echarts`
- `CaomeiQRCode`'s `qrcode` encoder is a direct dependency shipped with the library and tree-shaken when unused.

See each component page for usage; see [Versioning & Compatibility](./version-policy.md) for the compatibility policy.

## On-demand and Nuxt

- [Getting started](./getting-started.md): minimal setup and the first component.
- On-demand imports and Nuxt module options: see [Getting started](./getting-started.md) and [Architecture §5](/design/architecture).
- Local development: [Local linking](./local-linking.md).

## Verify

```sh
pnpm typecheck:docs
pnpm docs:build
```
