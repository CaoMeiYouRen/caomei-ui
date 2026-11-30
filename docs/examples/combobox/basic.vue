<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiCombobox } from '@/components/combobox'

const value = ref<string | null>(null)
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
        placeholder="选择或输入筛选"
    />
</template>
