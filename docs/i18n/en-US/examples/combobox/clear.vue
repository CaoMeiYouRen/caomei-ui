<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiCombobox } from '@/components/combobox'

const value = ref<string | null>('banana')
const fruits = [
    { label: 'Apple', value: 'apple' },
    { label: 'Banana', value: 'banana' },
    { label: 'Cherry', value: 'cherry' },
]
</script>

<template>
    <CaomeiCombobox
        v-model="value"
        :options="fruits"
        label="Fruit"
        show-clear
        placeholder="Select a fruit"
    />
    <p class="combobox-demo__hint">
        Current value: {{ value ?? 'none' }}
    </p>
</template>

<style scoped>
.combobox-demo__hint {
    margin: var(--caomei-space-2) 0 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
