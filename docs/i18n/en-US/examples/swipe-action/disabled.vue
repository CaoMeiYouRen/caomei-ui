<script setup lang="ts">
import { CaomeiSwipeAction } from '@/components/swipe-action'
</script>

<template>
    <CaomeiSwipeAction
        class="swipe-action-disabled"
        disabled
    >
        <div class="swipe-action-disabled__row">
            <span>Archived task</span>
            <span class="swipe-action-disabled__meta">Swiping disabled</span>
        </div>
        <template #end>
            <button
                class="swipe-action-disabled__action"
                type="button"
                disabled
            >
                Delete
            </button>
        </template>
    </CaomeiSwipeAction>
</template>

<style scoped>
.swipe-action-disabled__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 56px;
    padding: 0 var(--caomei-space-3);
    border: 1px solid var(--caomei-color-border);
    background: var(--caomei-color-bg-elevated);
}

.swipe-action-disabled {
    border-radius: var(--caomei-radius-md);
}

.swipe-action-disabled__meta {
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}

.swipe-action-disabled__action {
    min-width: 72px;
    border: 0;
    background: var(--caomei-color-danger);
    color: #fff;
    font: inherit;
    cursor: not-allowed;
    opacity: 0.6;
}
</style>
