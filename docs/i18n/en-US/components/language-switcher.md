# LanguageSwitcher

A dropdown language switcher: it lists candidate locales and writes the choice back. It only switches the UI and never changes `ConfigProvider` itself; candidates default to the registered built-in locales and each label is the language's own name.

## Basic usage

`v-model` writes the chosen locale back; hand it to `CaomeiConfigProvider :locale` to apply the switch.

<demo
    vue="../examples/language-switcher/basic.vue"
    ssg="true"
/>

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `locales` | `CaomeiLocale[]` | registered locales | Candidate locales; defaults to the keys of `caomeiLocales` |
| `modelValue` | `CaomeiLocale` | — | Controlled current locale (`v-model`); follows `useLocaleCode()` when omitted |
| `label` | `string` | `''` | Accessible-name prefix (e.g. "Language"); the current locale name stands alone when omitted |
| `disabled` | `boolean` | `false` | Disables the trigger |

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `update:modelValue` | `CaomeiLocale` | Selected locale changed; the parent must write it back when controlled |
| `change` | `CaomeiLocale` | Same source as `update:modelValue`, for listeners that only need the change |

## Interaction and accessibility

- **Naming**: `label` is the accessible-name prefix and is combined with the current locale name. `label` is the only naming entry — when passed it overrides a forwarded `aria-label`; otherwise the forwarded value applies.
- **Candidate locales**: only registered locales are listed by default, so switching to an unregistered locale cannot silently fall back; `locales` selects them explicitly. Unregistered locales can still be passed, but their copy falls back to `zh-CN` (see [Built-in text and locales](./locale)).
- **Labels**: come from `Intl.DisplayNames` and vary with the runtime ICU version, so Node and browsers can differ slightly.
- **Keyboard and screen readers**: the trigger is a native `button` and entries are `menuitemradio`; DropdownMenu provides Enter / arrow keys / Esc.
- **Attribute target**: `id` / `data-*` / `aria-*` and event listeners land on the trigger `button`, and `class` / `style` merge onto the same element.
- **Uncontrolled semantics**: without `modelValue` the component follows `useLocaleCode()`, and a choice only updates its own display — `ConfigProvider` stays untouched.

## Styling

No dedicated variables: the trigger reuses Button (`ghost` + `sm`) and the menu reuses DropdownMenu tokens.

<ComponentApi name="language-switcher" />
