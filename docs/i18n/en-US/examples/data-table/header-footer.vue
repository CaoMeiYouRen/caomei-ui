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
    { key: 'name', header: 'Name' },
    { key: 'role', header: 'Role' },
]

const data = ref<User[]>([
    { id: 1, name: 'Ada', role: 'Owner' },
    { id: 2, name: 'Bob', role: 'Member' },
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
            <strong class="demo-title">Team members</strong>
            <CaomeiButton size="sm" @click="total += 1">
                Refresh
            </CaomeiButton>
        </template>
        <template #footer>
            <span class="demo-summary">{{ data.length }} members · refreshed {{ total }} times</span>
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
