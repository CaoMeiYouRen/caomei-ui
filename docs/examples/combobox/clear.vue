<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiCombobox } from '@/components/combobox'

const value = ref<string | null>('banana')
const fruits = [
    { label: '苹果', value: 'apple' },
    { label: '香蕉', value: 'banana' },
    { label: '樱桃', value: 'cherry' },
]
</script>

<template>
    <CaomeiCombobox
        v-model="value"
        :options="fruits"
        label="水果"
        show-clear
        placeholder="选择水果"
    />
    <p class="combobox-demo__hint">
        当前值：{{ value ?? '未选择' }}
    </p>
</template>

<style scoped>
.combobox-demo__hint {
    margin: var(--caomei-space-2) 0 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
