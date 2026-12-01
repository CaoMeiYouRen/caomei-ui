<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiDragSort } from '@/components/drag-sort'

interface Task {
    id: number
    title: string
}

const tasks = ref<Task[]>([
    { id: 1, title: 'Review this week\'s tasks' },
    { id: 2, title: 'Reply to the design review' },
    { id: 3, title: 'Prepare the weekly meeting notes' },
])
</script>

<template>
    <CaomeiDragSort
        v-model="tasks"
        :item-key="(item) => (item as Task).id"
        handle=".drag-sort-demo__handle"
    >
        <template #default="{index}">
            <div class="drag-sort-demo__row">
                <span class="drag-sort-demo__handle" aria-hidden="true">⋮⋮</span>
                <span>{{ tasks[index]?.title }}</span>
            </div>
        </template>
    </CaomeiDragSort>
</template>

<style scoped>
.drag-sort-demo__row {
    display: flex;
    align-items: center;
    gap: var(--caomei-space-3);
    min-height: 48px;
    padding: 0 var(--caomei-space-3);
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg);
}

.drag-sort-demo__handle {
    color: var(--caomei-color-text-muted);
    letter-spacing: -2px;
}
</style>
