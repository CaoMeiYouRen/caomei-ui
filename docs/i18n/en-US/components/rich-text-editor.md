# RichTextEditor

A **lightweight wrapper** around the third-party `md-editor-v3` Markdown editor: `v-model` binds the Markdown source, while the theme and language follow the host state automatically with no per-item wiring. The kernel is an **optional peer dependency**, loaded on demand.

> **Browser usage: install the kernel and pass it through `kernel`**
>
> ```sh
> pnpm add md-editor-v3
> ```
>
> The kernel is an **optional peer dependency** (this library does not force it and the public type surface never references it). A missing peer no longer blocks the build — the loader uses a runtime specifier; but the browser cannot resolve a bare specifier, so the consumer imports `MdEditor` (and `config`) plus `md-editor-v3/lib/style.css` and passes `kernel`. The extra locale pack `@vavt/cm-extension` ships with this library (no manual install). See [Dependencies and styling](#dependencies-and-styling) below.

## Basic usage

`v-model` binds the Markdown source (`string`); `height` sets the editor height, `placeholder` provides an empty-state hint and `label` renders the container's accessible name (`role="group"` + `aria-label`).

<demo
    vue="../../en-US/examples/rich-text-editor/basic.vue"
    ssg="true"
/>

## Theme and locale linkage

- **Theme**: the wrapper observes the root element's `.dark` / `.light` classes, `data-scheme="auto"` and the manually set `data-theme` — the same source of truth as `useTheme()` — and drives the editor's `theme` from it. Switching the host theme updates the editor in place, with no remount.
- **Locale**: the wrapper reads the host locale id through `useLocaleCode()` and maps it to the editor language key: `zh-CN` / `en-US` / `zh-TW` / `ko-KR` / `es-ES` / `fr-FR` / `de-DE` / `pt-BR` pass through, while `ja-JP` maps to `jp-JP` and `ru-RU` maps to `ru` (key renaming). Every locale except `zh-CN` / `en-US` loads its text on demand from `@vavt/cm-extension`. Changing `<CaomeiConfigProvider>`'s `locale` at runtime updates the editor language immediately.
- Unregistered locales fall back to `zh-CN` with a console warning; the `theme` prop is an escape hatch only, for bypassing the derivation.

## Read-only and preview

- `readonly` is read-only (preview / scroll / copy, but not edit); `disabled` disables the whole editor.
- `preview` (default `true`) controls the preview pane; `toolbars` customizes the toolbar items (the kernel's default toolbar is used when omitted).

## Image upload

`uploader` receives the picked image files (`File[]`) and returns the URLs to embed in the Markdown; when omitted, the kernel's built-in behavior applies (inlines the image as a data URL). `noUploadImg` disables the upload entry entirely. A failed upload does not throw; it calls back with an empty list and emits a console warning.

<demo
    vue="../../en-US/examples/rich-text-editor/upload.vue"
    ssg="true"
/>

## Scope

- **No in-house editor**: the kernel, toolbar and Markdown engine all come from `md-editor-v3`; this component does not reimplement them.
- Stays **Markdown**-only; no HTML rich-text mode.
- Does not override the editor's internal color tokens ("compatible theme" is deferred; trigger is a downstream report that the editor's visuals diverge from the host).
- No standalone read-only rendering component; use `readonly` for article display for now.

## Security and trust boundary

This component hands the Markdown source to `md-editor-v3` (kernel: markdown-it) and performs **no extra runtime sanitisation**; protocol-level protection comes from the kernel's defaults, while deciding what is trustworthy and sanitising it further is the consumer's job.

- **Input assumption**: content is **trusted** (the author's own notes, admin-entered text). Raw HTML is off by default, so `<script>`, `on*` handlers and `<iframe>` in the Markdown source are not compiled or executed.
- **Protocol-level protection (kernel default)**: markdown-it's link validator blocks `vbscript:` / `javascript:` / `file:` / `data:` and only allows `data:image/(gif|png|jpeg|webp)`. Links and images written in **Markdown syntax** are therefore already protected by scheme, with nothing extra for the consumer to do.
- **Rendering surfaces that are on by default** (kernel behaviour):
  - `mermaid` fences → SVG (the kernel runs mermaid at its `strict` security level);
  - `katex` fences → formulas;
  - `echarts` fences → charts;
  - This component has no `href` / `src` style URL props; images and links all come from the Markdown source and therefore go through that validation.
- **Consumer responsibility**: judge trust before rendering user-submitted Markdown back. From cheapest to most thorough:
  1. only let trusted authors write (personal notes, internal admin), no extra work;
  2. clean the source before rendering: strip `mermaid` / `katex` / `echarts` fences and inline HTML;
  3. for stricter output cleaning, pass the kernel's `sanitize` through (post-processes the compiled HTML; hook up DOMPurify / sanitize-html), or turn a surface off with `no-mermaid` / `no-katex` / `no-echarts`. These are **undocumented kernel escape hatches** that change with the kernel version, not stable API of this component.
- **iframe allow-list**: with the current configuration iframe has no execution surface (raw HTML is off). If a host turns raw HTML on or rewrites the render pipeline, the iframe allow-list and protocol checks are the host's responsibility.

## Dependencies and styling

- `md-editor-v3` (kernel) is an **optional peer dependency**: install it before using this component (`pnpm add md-editor-v3`). `@vavt/cm-extension` (extra locale pack) ships with this library for the eight on-demand locales other than `zh-CN` / `en-US` (`zh-TW` / `ja-JP` / `ko-KR` / `es-ES` / `fr-FR` / `de-DE` / `ru-RU` / `pt-BR`); no manual install needed.
- When `md-editor-v3` is not installed: the build no longer fails (the runtime specifier is not statically resolved). Without a `kernel` the loader falls back to the runtime specifier, which only suits Node / SSR; browsers need the injected kernel. The component's placeholder covers **runtime load failures**, rendering a `role="alert"` placeholder and a console warning.
- Kernel styles are imported by the consumer when injecting the kernel (`import 'md-editor-v3/lib/style.css'`); extension locale bundles are still loaded on demand by the component.
- The kernel styles and texts are loaded **on demand** by the component (`md-editor-v3/lib/style.css` and friends); the host does not need to `import` them manually.
- Override hooks: `--caomei-rich-text-editor-radius` (radius), `--caomei-rich-text-editor-min-height` (placeholder min height).
- The container border uses the interactive control-boundary token (`--caomei-color-control-border`, ≥ 3:1 against `bg` / `bg-elevated`); the kernel root's `data-theme` triggers this library's dark tokens, so the wrapper bridges the value before applying it and keeps the preset value intact.

## Migrating from mavon-editor

A downstream project currently uses `mavon-editor`, which required five manual compensations during integration (per-branch language mapping, `ko-KR` fallback, per-item dark backgrounds, patching internal methods, SSR isolation plus manual style imports). This component folds them into built-in linkage:

| mavon-editor integration | This component |
| --- | --- |
| `v-model` (Markdown source) | Same name (`string`) |
| `language` mapped branch by branch (`ja-JP → ja`, `ko-KR` unsupported and falling back to `en`) | Derived from the host `locale`, covering all ten built-in locales (`ja-JP → jp-JP`, `ru-RU → ru`) |
| `toolbarsBackground` / `editorBackground` / `previewBackground` injected per item | `theme` derived from the host dark state; no manual background injection |
| `patchMavonEditorComponent` overriding internal methods | Not needed (the kernel is a native Vue 3 implementation) |
| `defineAsyncComponent` + `.client.vue` + manual `import 'mavon-editor/dist/css/index.css'` | The component loads the kernel and styles on demand; SSR renders a placeholder and the kernel loads after client mount |

> **Known intentional difference**: this component is backed by `md-editor-v3`, so toolbar items, shortcuts and rendering details are not identical to `mavon-editor`; use this page's props table as the reference when migrating. PrimeVue ships no Markdown editor component, so there is no PrimeVue mapping entry.

## Mobile

- At 320 / 390 / 768 the editor is `width: 100%` + `min-width: 0`: the kernel toolbar is `nowrap`, so `min-width: 0` is the load-bearing declaration that keeps narrow screens from breaking the container (per-width readings in the [mobile readiness matrix](/en-US/guide/mobile-readiness)).
- There is no narrow-screen rule of its own: toolbar overflow is handled inside the kernel and the editor height comes from the consumer's container; `data-density="touch"` does not change the editor size.
- Known boundary: the three widths were not measured individually.

<ComponentApi name="rich-text-editor" />
