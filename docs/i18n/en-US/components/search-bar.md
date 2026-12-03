# SearchBar

A mobile search bar: input + clear + cancel + Enter submit, with an optional loading indicator and empty-state slot. The component owns the input and actions, not the result list; render results on the page or through the `empty` slot.

## Basic usage

<demo
    vue="../examples/search-bar/basic.vue"
    ssg="true"
/>

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiSearchBar } from 'caomei-ui'

const keyword = ref('')
</script>

<template>
    <CaomeiSearchBar
        v-model="keyword"
        placeholder="Search tasks"
        @search="(value) => console.log(value)"
        @clear="() => console.log('cleared')"
        @cancel="() => console.log('cancelled')"
    >
        <template #empty>
            No recent searches
        </template>
    </CaomeiSearchBar>
</template>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `modelValue` | `string` | `''` | Controlled input value (`v-model`) |
| `placeholder` | `string` | Locale's "Search" | Input placeholder |
| `disabled` | `boolean` | `false` | Disables the input and cancel action |
| `readonly` | `boolean` | `false` | Read-only: no input, but focus and copy still work |
| `loading` | `boolean` | `false` | Shows a loading indicator, sets `aria-busy` and disables cancel |
| `clearable` | `boolean` | `true` | Shows a clear button when there is a value |
| `showCancel` | `boolean` | `true` | Whether to render the cancel button |
| `cancelText` | `string` | Locale's "Cancel" | Cancel button text |
| `ariaLabel` | `string` | Locale's "Search" | Accessible name of the search input |
| `name` | `string` | — | Native `name` |
| `autocomplete` | `string` | `'off'` | Native `autocomplete` |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:modelValue` | `value: string` | Input value changes |
| `search` | `value: string` | Enter submitted; not emitted while disabled / read-only |
| `clear` | — | Clear button clicked (the input has already cleared the value) |
| `cancel` | — | Cancel clicked; the component clears the input first, then emits |
| `focus` / `blur` | `FocusEvent` | Input focus changes |

## Slots

| Slot | Description |
| --- | --- |
| `empty` | Inline empty state shown when the input is empty and not loading; the result list stays with the consumer |

## States and boundaries

- **Submit**: only Enter on the input emits `search`. For a separate "Search" button, place it outside the bar or compose `Input` + `Button` directly.
- **Cancel**: rendered by default and clears the input; it does not close a page or touch the router. Pass `:show-cancel="keyword.length > 0"` to show it only with content.
- **Loading**: `loading` only shows the indicator and disables cancel; the input stays editable so the keyword can change while a request is in flight.
- **Empty**: the `empty` slot renders when `modelValue` is empty and not loading; whitespace counts as empty. Whether an empty submit shows a message is up to the `search` handler.
- **Text**: reuses the existing `transfer.search` / `confirm.cancel` / `input.clear` strings; no locale keys were added. Override with `placeholder` / `cancelText` / `ariaLabel` for branding.

## Accessibility

- The input uses `type="search"` and takes its accessible name from `ariaLabel` or the locale's "Search"; the clear button reuses the input's locale "Clear".
- Cancel is a native `button`; while loading the bar sets `aria-busy="true"` and the indicator carries the locale's "Loading" text.
- Disabled / read-only states apply both native attributes and action guards, so scripted events cannot emit a submit either.

## Mobile

- The root is a `width: 100%` column and the input row uses `min-width: 0`, so 320 / 390 / 768 all follow the container without horizontal overflow.
- Touch density: put the bar inside a `data-density="touch"` subtree for 44px heights; do not enlarge the input alone.
- Safe area and stickiness belong to the page shell (see the [mobile guide](/en-US/guide/mobile#search-bar)); SearchBar itself never uses fixed positioning.

<ComponentApi name="search-bar" />
