<script setup lang="ts">
import { PopoverTrigger } from 'reka-ui'
import { inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { triggerElementKey } from '../_shared/trigger-element'
import type { PopoverTriggerProps } from './types'

defineOptions({ name: 'CaomeiPopoverTrigger', inheritAttrs: false })

const props = withDefaults(defineProps<PopoverTriggerProps>(), {
    disabled: false,
    unstyled: false,
})

const rootRef = ref<{ $el?: unknown } | null>(null)
const triggerEl = inject(triggerElementKey, null)

onMounted(() => {
    const element = rootRef.value?.$el
    if (triggerEl && element instanceof HTMLElement) {
        triggerEl.value = element
    }
})

onBeforeUnmount(() => {
    if (triggerEl) {
        triggerEl.value = null
    }
})
</script>

<template>
    <PopoverTrigger
        ref="rootRef"
        v-bind="$attrs"
        :disabled="props.disabled || undefined"
        :class="props.unstyled ? undefined : 'caomei-popover__trigger'"
    >
        <slot />
    </PopoverTrigger>
</template>

<style scoped>
.caomei-popover__trigger {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--caomei-popover-trigger-gap, var(--caomei-space-1));
    height: var(--caomei-popover-trigger-height, var(--caomei-control-height-md));
    padding: 0 var(--caomei-popover-trigger-padding-x, var(--caomei-space-3));
    border: 1px solid var(--caomei-popover-trigger-border, var(--caomei-color-control-border));
    border-radius: var(--caomei-popover-trigger-radius, var(--caomei-radius-md));
    background: var(--caomei-popover-trigger-bg, var(--caomei-color-bg));
    color: var(--caomei-color-text);
    font: inherit;
    font-size: var(--caomei-font-size-md);
    white-space: nowrap;
    cursor: pointer;
    transition: background-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard), border-color var(--caomei-motion-duration-base) var(--caomei-motion-ease-standard);
}

.caomei-popover__trigger:hover:not(:disabled) {
    background: var(--caomei-color-bg-elevated);
}

.caomei-popover__trigger:focus-visible {
    outline: var(--caomei-focus-ring-width) var(--caomei-focus-ring-style) var(--caomei-focus-ring-color);
    outline-offset: var(--caomei-focus-ring-offset, 2px);
}

.caomei-popover__trigger:disabled {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

@media (prefers-reduced-motion: reduce) {
    .caomei-popover__trigger {
        transition: none;
    }
}
</style>
