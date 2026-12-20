# Built-in text and locales

Some components show user-facing text (accessible names, empty states, button labels) that comes from the library's built-in messages, kept in `src/locale` and defaulting to `zh-CN`. An app can inject a locale and message overrides through `<CaomeiConfigProvider>` (or `provideLocale()`) and switch them at runtime.

> Built-in component text and the documentation site's i18n (`docs/i18n`) are two different things: the former is runtime text used by the library, the latter is page translation for this site.

## Exports

```ts
import {
  CaomeiConfigProvider,
  PRE_REGISTERED_LOCALES,
  caomeiLocaleCodeKey,
  caomeiLocaleKey,
  caomeiLocales,
  defaultLocale,
  defaultLocaleMessages,
  provideLocale,
  registerLocale,
  useLocale,
  useLocaleCode,
  type CaomeiLocale,
  type CaomeiLocaleMessageOverrides,
  type CaomeiLocaleMessages,
  type ProvideLocaleOptions,
} from 'caomei-ui'
```

| Name | Type | Description |
| --- | --- | --- |
| `caomeiLocales` | `Partial<Record<CaomeiLocale, CaomeiLocaleMessages>>` | **Registered** message table: initial value = `PRE_REGISTERED_LOCALES`; other locales are added via `registerLocale` |
| `PRE_REGISTERED_LOCALES` | `readonly ['zh-CN', 'en-US']` (`as const` tuple) | Locales registered with the package root (usable without registration) |
| `registerLocale` | `(code: CaomeiLocale, messages: CaomeiLocaleMessages) => void` | Registers one built-in locale's messages (call before or after `provideLocale`; see "On-demand locales") |
| `defaultLocale` | `CaomeiLocale` | Default locale, currently `'zh-CN'` |
| `defaultLocaleMessages` | `CaomeiLocaleMessages` | Full message object of the default locale |
| `CaomeiLocale` | `'zh-CN' \| 'en-US' \| 'zh-TW' \| 'ja-JP' \| 'ko-KR' \| 'es-ES' \| 'fr-FR' \| 'de-DE' \| 'ru-RU' \| 'pt-BR' \| 'it-IT' \| 'nl-NL' \| 'pl-PL' \| 'tr-TR' \| 'vi-VN' \| 'th-TH' \| 'id-ID'` | Built-in locale id (**not** the same as "registered": every locale except `zh-CN` / `en-US` must be imported and registered) |
| `CaomeiLocaleMessages` | interface | Full message shape, useful for typing custom messages |
| `CaomeiLocaleMessageOverrides` | `{ [K in keyof CaomeiLocaleMessages]?: Partial<CaomeiLocaleMessages[K]> }` | Per-namespace partial overrides |
| `CaomeiConfigProvider` | component | Renderless provider (default slot only); props: `locale` / `messages` |
| `provideLocale` | `(options?: ProvideLocaleOptions) => ComputedRef<CaomeiLocaleMessages>` | Provides messages and the locale id for non-component / custom-provider cases; must be called in setup |
| `useLocale` | `() => ComputedRef<CaomeiLocaleMessages>` | Reads the injected messages; falls back to `defaultLocaleMessages` when none are injected |
| `useLocaleCode` | `() => ComputedRef<CaomeiLocale>` | Reads the injected locale id; falls back to `defaultLocale` when none is injected |
| `caomeiLocaleKey` | `InjectionKey<ComputedRef<CaomeiLocaleMessages>>` | Message injection key, for custom providers |
| `caomeiLocaleCodeKey` | `InjectionKey<ComputedRef<CaomeiLocale>>` | Locale-id injection key, for custom providers |

## Message groups and consuming components

`CaomeiLocaleMessages` is split into 42 namespaces by component area, covering the consuming components below (the table is checked against `src/locale/types.ts` by `check-locale-ledger`):

| Namespace | Keys | Consuming component |
| --- | --- | --- |
| `actionSheet` | `label` `cancel` | ActionSheet |
| `anchor` | `label` | Anchor |
| `autoComplete` | `empty` `open` | AutoComplete |
| `backTop` | `label` | BackTop |
| `calendar` | `prev` `next` `label` | Calendar / DatePicker |
| `carousel` | `prev` `next` `slide` | Carousel |
| `cascader` | `empty` `clear` | Cascader |
| `chart` | `loading` `loadFailed` | Chart |
| `checkbox` | `selectAll` | CheckboxGroup |
| `colorPicker` | `label` `hex` `hue` `area` `swatches` `saturation` `brightness` `areaRole` `thumbRole` | ColorPicker |
| `confirm` | `confirm` `cancel` | ConfirmDialog |
| `dataView` | `empty` | DataView / Empty |
| `datePicker` | `label` `range` `rangeStart` `rangeEnd` `time` `hour` `minute` `second` `prevYear` `nextYear` | DatePicker |
| `dialog` | `label` `close` `maximize` `restore` | Dialog |
| `drawer` | `label` `close` | Drawer |
| `dragSort` | `moveUp` `moveDown` `moved` | DragSort |
| `fileUpload` | `choose` `prompt` `noFileChosen` `fileChosen` `sizeExceeded` `remove` | FileUpload |
| `image` | `label` `preview` `close` `zoomIn` `zoomOut` `resetZoom` `zoomToolbar` `rotateLeft` `rotateRight` | Image |
| `input` | `clear` | Input |
| `inputNumber` | `increase` `decrease` | InputNumber |
| `inputOtp` | `cellLabel` | InputOtp |
| `message` | `close` | Message |
| `multiSelect` | `open` `remove` `empty` `clear` | MultiSelect、Combobox |
| `navBar` | `label` `back` | NavBar |
| `pagination` | `label` `first` `previous` `next` `last` `page` `rowsPerPage` `range` | Paginator |
| `infiniteScroll` | `loading` `finished` `error` `retry` | InfiniteScroll |
| `password` | `show` `hide` `prompt` `weak` `medium` `strong` | Password |
| `pinchZoom` | `label` `zoomIn` `zoomOut` `reset` | PinchZoom |
| `progress` | `loading` `bar` | ProgressBar / ProgressSpinner / AutoComplete / DataTable / DataView |
| `qrcode` | `label` `loading` `loadFailed` | QRCode |
| `rating` | `label` `readonlyLabel` `valueLabel` | Rating |
| `pullRefresh` | `pulling` `release` `refreshing` | PullRefresh |
| `richTextEditor` | `loading` `loadFailed` | RichTextEditor |
| `select` | `clear` | Select |
| `slider` | `thumb` `minimum` `maximum` | Slider |
| `splitButton` | `menu` | SplitButton |
| `splitter` | `resize` | Splitter |
| `stepper` | `label` | Stepper |
| `tag` | `close` | Tag |
| `swipeAction` | `startLabel` `endLabel` | SwipeAction |
| `table` | `empty` `selectAll` `selectRow` `expandRowGroup` `collapseRowGroup` `expandRow` `collapseRow` `columnResize` | DataTable |
| `tabbar` | `label` | Tabbar |
| `tagsInput` | `clear` | TagsInput |
| `transfer` | `source` `target` `search` `empty` `moveToTarget` `moveToSource` | Transfer |
| `timePicker` | `hour` `minute` `second` `am` `pm` | TimePicker |
| `toast` | `label` `viewport` `close` | Toast |
| `tour` | `label` `next` `prev` `skip` `finish` | Tour |

## Quick start

Place `<CaomeiConfigProvider>` once near the application root; components inside its default slot then consume the injected messages:

```vue
<script setup lang="ts">
import { CaomeiConfigProvider } from 'caomei-ui'
</script>

<template>
  <CaomeiConfigProvider locale="en-US">
    <RouterView />
  </CaomeiConfigProvider>
</template>
```

`messages` overrides the base locale per namespace, for example to customize the pagination name and confirm button text:

```vue
<template>
  <CaomeiConfigProvider
    locale="zh-CN"
    :messages="{ pagination: { label: '翻页' }, confirm: { confirm: '提交' } }"
  >
    <RouterView />
  </CaomeiConfigProvider>
</template>
```

## Supported locales and translation status

| Locale | Native name | Distribution | Key coverage | Review status |
| --- | --- | --- | --- | --- |
| `zh-CN` | 简体中文 | Pre-registered | 148 / 148 | Source |
| `en-US` | English | Pre-registered | 148 / 148 | Not separately reviewed |
| `zh-TW` | 繁體中文 | Subpath | 148 / 148 | Reviewed |
| `ja-JP` | 日本語 | Subpath | 148 / 148 | Reviewed |
| `ko-KR` | 한국어 | Subpath | 148 / 148 | Reviewed |
| `es-ES` | Español | Subpath | 148 / 148 | Not reviewed |
| `fr-FR` | Français | Subpath | 148 / 148 | Not reviewed |
| `de-DE` | Deutsch | Subpath | 148 / 148 | Not reviewed |
| `ru-RU` | Русский | Subpath | 148 / 148 | Not reviewed |
| `pt-BR` | Português (Brasil) | Subpath | 148 / 148 | Not reviewed |
| `it-IT` | Italiano | Subpath | 148 / 148 | Not reviewed |
| `nl-NL` | Nederlands | Subpath | 148 / 148 | Not reviewed |
| `pl-PL` | Polski | Subpath | 148 / 148 | Not reviewed |
| `tr-TR` | Türkçe | Subpath | 148 / 148 | Not reviewed |
| `vi-VN` | Tiếng Việt | Subpath | 148 / 148 | Not reviewed |
| `th-TH` | ไทย | Subpath | 148 / 148 | Not reviewed |
| `id-ID` | Bahasa Indonesia | Subpath | 148 / 148 | Not reviewed |

> Key coverage is recomputed by `pnpm check:locale-keys` and is not hand-estimated. Review status reflects the native-language record only: `Source` is the simplified Chinese source; `Reviewed` has a translation review record (`zh-TW` / `ja-JP` / `ko-KR`, Phase 10); `Not reviewed` has no native review record (`en-US` was not separately reviewed; the phase-two seven locales are covered by [KL-7](/design/governance/2026-10-31-phase26-g4-rollback-and-known-limitations)). Not reviewed does not mean keys are missing; it means there is no native review sign-off. On 2026-12-09 `image` gained `zoomIn` / `zoomOut` / `resetZoom` / `zoomToolbar`; on 2026-12-10 it gained `rotateLeft` / `rotateRight` (zh-CN / en-US are the source text; the other 15 locales are drafted in house style and await native review). On 2026-12-20 `dialog` gained `maximize` / `restore` (zh-CN / en-US are the source text; the other 15 locales are drafted in house style and await native review).

## On-demand locales

Built-in locales come in two groups: **pre-registered** and **on-demand**. Apps that use one or two locales do not have to bundle the rest. The tables below are checked against `src/locale/index.ts` by `check-locale-ledger`.

| Group | Locales | How to use |
| --- | --- | --- |
| Pre-registered (available from the package root) | `zh-CN`, `en-US` | Use `locale="en-US"` directly; see `PRE_REGISTERED_LOCALES` |
| On-demand | `zh-TW`, `ja-JP`, `ko-KR`, `es-ES`, `fr-FR`, `de-DE`, `ru-RU`, `pt-BR`, `it-IT`, `nl-NL`, `pl-PL`, `tr-TR`, `vi-VN`, `th-TH`, `id-ID` | Import the subpath, then call `registerLocale()` |

Each subpath maps to a locale id (lowercase, hyphenated):

| Locale id | Subpath |
| --- | --- |
| `zh-TW` | `caomei-ui/locale/zh-tw` |
| `ja-JP` | `caomei-ui/locale/ja-jp` |
| `ko-KR` | `caomei-ui/locale/ko-kr` |
| `es-ES` | `caomei-ui/locale/es-es` |
| `fr-FR` | `caomei-ui/locale/fr-fr` |
| `de-DE` | `caomei-ui/locale/de-de` |
| `ru-RU` | `caomei-ui/locale/ru-ru` |
| `pt-BR` | `caomei-ui/locale/pt-br` |
| `it-IT` | `caomei-ui/locale/it-it` |
| `nl-NL` | `caomei-ui/locale/nl-nl` |
| `pl-PL` | `caomei-ui/locale/pl-pl` |
| `tr-TR` | `caomei-ui/locale/tr-tr` |
| `vi-VN` | `caomei-ui/locale/vi-vn` |
| `th-TH` | `caomei-ui/locale/th-th` |
| `id-ID` | `caomei-ui/locale/id-id` |

Synchronous registration (recommended): register in the app entry, then mount the provider.

```ts
import { createApp } from 'vue'
import { registerLocale } from 'caomei-ui'
import jaJP from 'caomei-ui/locale/ja-jp'
import App from './App.vue'

registerLocale('ja-JP', jaJP)

createApp(App).mount('#app')
```

Asynchronous registration (lazy-loading a locale, switching at runtime):

```ts
import { registerLocale } from 'caomei-ui'
import type { CaomeiLocaleMessages } from 'caomei-ui'

const loaders = {
  'zh-TW': () => import('caomei-ui/locale/zh-tw'),
  'ja-JP': () => import('caomei-ui/locale/ja-jp'),
  'ko-KR': () => import('caomei-ui/locale/ko-kr'),
  'es-ES': () => import('caomei-ui/locale/es-es'),
  'fr-FR': () => import('caomei-ui/locale/fr-fr'),
  'de-DE': () => import('caomei-ui/locale/de-de'),
  'ru-RU': () => import('caomei-ui/locale/ru-ru'),
  'pt-BR': () => import('caomei-ui/locale/pt-br'),
  'it-IT': () => import('caomei-ui/locale/it-it'),
  'nl-NL': () => import('caomei-ui/locale/nl-nl'),
  'pl-PL': () => import('caomei-ui/locale/pl-pl'),
  'tr-TR': () => import('caomei-ui/locale/tr-tr'),
  'vi-VN': () => import('caomei-ui/locale/vi-vn'),
  'th-TH': () => import('caomei-ui/locale/th-th'),
  'id-ID': () => import('caomei-ui/locale/id-id'),
} as const

export async function loadLocale(code: keyof typeof loaders): Promise<void> {
  const module = await loaders[code]()
  registerLocale(code, module.default as CaomeiLocaleMessages)
}
```

Nuxt: register in a plugin. The `caomei-ui/nuxt` module only handles component and composable auto-imports; it does not register locales.

```ts
// app/plugins/caomei-locale.ts
import { registerLocale } from 'caomei-ui'
import jaJP from 'caomei-ui/locale/ja-jp'

export default defineNuxtPlugin(() => {
  registerLocale('ja-JP', jaJP)
})
```

### Ordering and fallback

- **Registration timing**: calling `registerLocale()` before `provideLocale()` / `<CaomeiConfigProvider>` is recommended (it avoids a first-frame fallback and the unregistered warning). Registry updates bump an internal reactive version, so an already-created provider also recomputes when a locale is registered later or re-registered with updated messages. When loading lazily, `await` the registration before rendering to avoid a first-frame flash.
- **Using an unregistered locale**: the locale falls back to `zh-CN` (no throw) and a **non-production warning** points to the subpath to import and the registration call (`NODE_ENV === 'production'` silences it; browser production bundles keep the warning code because `globalThis.process` cannot be statically replaced).
- **Type is not availability**: `CaomeiLocale` lists the locales the package ships messages for. Passing an unregistered on-demand locale type-checks fine but still follows the fallback path above.

## Merging and fallback

- **Shallow merge per namespace**: overrides are merged namespace by namespace onto the base locale; in the example above `pagination` only overrides `label` and keeps the base text for the remaining keys.
- **Default fallback**: when `locale` is omitted the base is `defaultLocaleMessages` (`zh-CN`); an unregistered locale id also falls back to `zh-CN`. **A built-in locale is its own base** (uncovered keys in `ja-JP`, for instance, fall back to Japanese rather than Chinese), and overrides are still shallow-merged per namespace.
- **Precedence**: built-in text resolves as "explicit props > injected locale"; for example `<CaomeiPaginator label="翻页" />` overrides the injected `pagination.label`, while `<CaomeiPaginator />` uses the injected text.
- `messages` only overrides text and never changes component behaviour; omit keys you do not cover.

## Runtime switching

`locale` / `messages` may be a `ref`, a `computed`, or a getter; the provider evaluates them with a computed, so consuming components update automatically:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiConfigProvider, type CaomeiLocale } from 'caomei-ui'

const locale = ref<CaomeiLocale>('zh-CN')
</script>

<template>
  <CaomeiConfigProvider :locale="locale">
    <button type="button" @click="locale = locale === 'zh-CN' ? 'en-US' : 'zh-CN'">
      Switch to {{ locale === 'zh-CN' ? 'English' : '中文' }}
    </button>
    <RouterView />
  </CaomeiConfigProvider>
</template>
```

## Without the component

Outside a component tree, or with a custom provider, call `provideLocale()` (it must be called in `setup`) and read the text with `useLocale()`:

```ts
import { computed, ref } from 'vue'
import { provideLocale, useLocale, type CaomeiLocale } from 'caomei-ui'

const locale = ref<CaomeiLocale>('en-US')
const overrides = computed(() => ({ pagination: { label: 'Pages' } }))

// call in setup; locale / messages accept a ref or getter
provideLocale({ locale, messages: overrides })

// read the injected messages in any descendant
const messages = useLocale()
```

## Downstream example: momei

momei is a Nuxt 4 + vue-i18n downstream project with five locales — `zh-CN` / `zh-TW` / `en-US` / `ja-JP` / `ko-KR` — all of which are built into caomei-ui (a subset of its seventeen locales). The example below maps vue-i18n's current locale to caomei-ui's `locale`, so switching the language takes effect immediately (caomei-ui does not depend on vue-i18n; this is only an integration demo).

> Note: `caomeiLocales` is the **registered table** (initially only the pre-registered `zh-CN` / `en-US`), so it must **not** be used as a "built-in locale list" — on-demand locales have to be imported and registered first, otherwise they silently fall back to `zh-CN` (see "On-demand locales"). Use `CaomeiLocale` or `PRE_REGISTERED_LOCALES` for availability checks; the example below registers three on-demand locales up front (the same applies to the rest).

```ts
// app/plugins/caomei-locale.ts (Nuxt plugin form)
import { registerLocale } from 'caomei-ui'
import jaJP from 'caomei-ui/locale/ja-jp'
import koKR from 'caomei-ui/locale/ko-kr'
import zhTW from 'caomei-ui/locale/zh-tw'

registerLocale('zh-TW', zhTW)
registerLocale('ja-JP', jaJP)
registerLocale('ko-KR', koKR)
```

```vue
<!-- app.vue -->
<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { CaomeiConfigProvider, PRE_REGISTERED_LOCALES, defaultLocale, type CaomeiLocale } from 'caomei-ui'

const { locale } = useI18n()

// Available locales = pre-registered set ∪ the on-demand locales registered above;
// the registry keys (`caomeiLocales`) are exactly the registered set.
const availableLocales: CaomeiLocale[] = [
  ...PRE_REGISTERED_LOCALES,
  'zh-TW',
  'ja-JP',
  'ko-KR',
]

const caomeiLocale = computed<CaomeiLocale>(() =>
  availableLocales.includes(locale.value as CaomeiLocale)
    ? (locale.value as CaomeiLocale)
    : defaultLocale,
)
</script>

<template>
  <CaomeiConfigProvider :locale="caomeiLocale">
    <NuxtPage />
  </CaomeiConfigProvider>
</template>
```

- Once registered, all five languages use the built-in text directly, so no `messages` are needed; a locale that is not registered falls back to `zh-CN` with a non-production warning.
- When only a few strings need adjusting (brand wording, for example), `messages` still works as a minimal override: `{ pagination: { label: '頁面' } }`, with uncovered keys falling back to that locale's own text.
- `locale` is a `computed`, so caomei-ui's built-in text updates as soon as vue-i18n switches language, with no extra `watch`.

## Constraints and notes

- Values in `messages` must be non-blank strings. For example, injecting a blank string for `toast.label` is rejected by Reka's `ToastProvider`, which throws (`Invalid prop \`label\` supplied to \`ToastProvider\`. Expected non-empty \`string\`.`); omit keys you do not cover instead of passing an empty string.
- Seventeen built-in locales: `zh-CN` / `en-US` / `zh-TW` / `ja-JP` / `ko-KR` / `es-ES` / `fr-FR` / `de-DE` / `ru-RU` / `pt-BR` / `it-IT` / `nl-NL` / `pl-PL` / `tr-TR` / `vi-VN` / `th-TH` / `id-ID`. `zh-CN` and `en-US` are pre-registered with the package root; the other fifteen are imported on demand from `caomei-ui/locale/<code>` (see "On-demand locales"). Locales outside the library are injected by the downstream project, either as a full replacement or as partial overrides.
- New component text must be added to every built-in locale: `pnpm check:locale-keys` checks namespaces, key sets and placeholders against the `zh-CN` baseline (a missing translation, a stray key, or a dropped `{page}`-style placeholder fails the check), and compares the on-demand locales row by row as well (independent of whether they are pre-registered).
- Built-in component text and the documentation site's `docs/i18n` page translation do not affect each other; this page describes runtime message injection.
- See also: [Composables](/en-US/components/composables), [ConfirmDialog](/en-US/components/confirm-dialog), and [Paginator](/en-US/components/paginator).
