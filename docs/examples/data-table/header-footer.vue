<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiButton } from '@/components/button'
import { CaomeiDataTable } from '@/components/data-table'
import type { DataTableColumn } from '@/components/data-table'

interface User {
    id: number
    name: string
    role: string
}

const columns: DataTableColumn<User>[] = [
    { key: 'name', header: '姓名' },
    { key: 'role', header: '角色' },
]

const data = ref<User[]>([
    { id: 1, name: 'Ada', role: '管理员' },
    { id: 2, name: 'Bob', role: '成员' },
])

const total = ref(0)
</script>

<template>
    <CaomeiDataTable
        :data="data"
        :columns="columns"
        row-key="id"
    >
        <template #header>
            <strong class="demo-title">团队成员</strong>
            <CaomeiButton size="sm" @click="total += 1">
                刷新
            </CaomeiButton>
        </template>
        <template #footer>
            <span class="demo-summary">共 {{ data.length }} 人 · 刷新 {{ total }} 次</span>
        </template>
    </CaomeiDataTable>
</template>

<style scoped>
.demo-title {
    margin-inline-end: auto;
}

.demo-summary {
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
