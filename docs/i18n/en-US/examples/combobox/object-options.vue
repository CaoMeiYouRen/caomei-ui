<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiCombobox } from '@/components/combobox'

const value = ref<number | null>(2)
const members = [
    { id: 1, name: 'Alice', team: 'Frontend' },
    { id: 2, name: 'Bob', team: 'Backend' },
    { id: 3, name: 'Carol', team: 'Design' },
]
</script>

<template>
    <CaomeiCombobox
        v-model="value"
        :options="members"
        option-label="name"
        option-value="id"
        label="Owner"
        placeholder="Select an owner"
    >
        <template #option="{option}">
            {{ option.name }} ({{ option.team }})
        </template>
    </CaomeiCombobox>
</template>
