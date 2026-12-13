<script setup lang="ts">
import { EditableInput } from 'reka-ui'
import type { EditableInputProps } from './types'

defineOptions({ name: 'CaomeiEditableInput', inheritAttrs: false })

defineProps<EditableInputProps>()
</script>

<template>
    <EditableInput
        v-bind="$attrs"
        :aria-label="label || undefined"
        class="caomei-editable__input"
    />
</template>

<style scoped>
.caomei-editable__input {
    box-sizing: border-box;
    width: var(--caomei-editable-input-width, 12rem);
    max-width: 100%;
    min-height: var(--caomei-control-height-sm);
    padding: 0 var(--caomei-space-2);
    border: 1px solid var(--caomei-color-control-border);
    border-radius: var(--caomei-radius-sm);
    background: var(--caomei-color-bg);
    color: inherit;
    font: inherit;
}

.caomei-editable__input:focus-visible {
    /* 默认边界用控件边界色，聚焦转主色：1px 边界跃迁承担 ≥3:1 的可见性，外发光仅作装饰 */
    border-color: var(--caomei-color-primary);
    outline: none;
    box-shadow: var(--caomei-focus-glow);
}
</style>
