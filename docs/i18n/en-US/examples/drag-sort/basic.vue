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
                <span
                    class="drag-sort-demo__handle"
                    aria-hidden="true"
                >
                    <svg
                        viewBox="0 0 16 16"
                        width="16"
                        height="16"
                        fill="currentColor"
                    >
                        <circle
                            cx="6"
                            cy="4"
                            r="1.2"
                        />
                        <circle
                            cx="10"
                            cy="4"
                            r="1.2"
                        />
                        <circle
                            cx="6"
                            cy="8"
                            r="1.2"
                        />
                        <circle
                            cx="10"
                            cy="8"
                            r="1.2"
                        />
                        <circle
                            cx="6"
                            cy="12"
                            r="1.2"
                        />
                        <circle
                            cx="10"
                            cy="12"
                            r="1.2"
                        />
                    </svg>
                </span>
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
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin-inline-start: calc(var(--caomei-space-3) * -1);
    color: var(--caomei-color-text-muted);
    cursor: grab;

    /* 手柄内不接管滚动，长按拖拽才不会被浏览器滚动打断 */
    touch-action: none;
    user-select: none;
}

.drag-sort-demo__handle:active {
    cursor: grabbing;
}
</style>
