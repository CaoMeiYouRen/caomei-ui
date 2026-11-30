<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiCombobox } from '@/components/combobox'

const value = ref<string | null>(null)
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
        placeholder="Select or type to filter"
    />
</template>
