<script setup lang="ts">
import { CaomeiSwipeAction } from '@/components/swipe-action'

const tasks = [
    { id: 1, title: 'Review this week\'s tasks', description: 'Before 18:00 today' },
    { id: 2, title: 'Reply to the design review', description: 'Tomorrow' },
]
</script>

<template>
    <ul class="swipe-action-demo">
        <li
            v-for="task in tasks"
            :key="task.id"
        >
            <CaomeiSwipeAction :threshold="40">
                <div class="swipe-action-demo__row">
                    <span class="swipe-action-demo__title">{{ task.title }}</span>
                    <span class="swipe-action-demo__meta">{{ task.description }}</span>
                </div>
                <template #start>
                    <button
                        class="swipe-action-demo__action swipe-action-demo__action--success"
                        type="button"
                    >
                        Complete
                    </button>
                </template>
                <template #end>
                    <button
                        class="swipe-action-demo__action swipe-action-demo__action--danger"
                        type="button"
                    >
                        Delete
                    </button>
                </template>
            </CaomeiSwipeAction>
        </li>
    </ul>
</template>

<style scoped>
.swipe-action-demo > li {
    border-radius: var(--caomei-radius-md);
    overflow: hidden;
}

.swipe-action-demo {
    display: grid;
    gap: var(--caomei-space-2);
    margin: 0;
    padding: 0;
    list-style: none;
}

.swipe-action-demo__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--caomei-space-3);
    min-height: 56px;
    padding: 0 var(--caomei-space-3);
    border: 1px solid var(--caomei-color-border);
    background: var(--caomei-color-bg);
}

.swipe-action-demo__title {
    font-weight: 600;
}

.swipe-action-demo__meta {
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}

.swipe-action-demo__action {
    min-width: 72px;
    border: 0;
    color: #fff;
    font: inherit;
    cursor: pointer;
}

.swipe-action-demo__action--success {
    background: var(--caomei-color-success);
}

.swipe-action-demo__action--danger {
    background: var(--caomei-color-danger);
}
</style>
