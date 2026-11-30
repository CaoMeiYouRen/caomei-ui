<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiCombobox } from '@/components/combobox'

const value = ref<number | null>(2)
const members = [
    { id: 1, name: '张三', team: '前端' },
    { id: 2, name: '李四', team: '后端' },
    { id: 3, name: '王五', team: '设计' },
]
</script>

<template>
    <CaomeiCombobox
        v-model="value"
        :options="members"
        option-label="name"
        option-value="id"
        label="负责人"
        placeholder="选择负责人"
    >
        <template #option="{option}">
            {{ option.name }}（{{ option.team }}）
        </template>
    </CaomeiCombobox>
</template>
