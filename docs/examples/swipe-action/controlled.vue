<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiSwipeAction } from '@/components/swipe-action'

const open = ref(false)
const side = ref<'start' | 'end' | null>(null)

function toggle(): void {
    open.value = !open.value
}
</script>

<template>
    <div class="swipe-action-controlled">
        <CaomeiSwipeAction
            v-model:open="open"
            class="swipe-action-controlled__item"
            :open-side="side ?? undefined"
            @update:open-side="side = $event"
        >
            <div class="swipe-action-controlled__row">
                <span>受控任务行</span>
                <span class="swipe-action-controlled__state">
                    {{ open ? `已展开：${side === 'start' ? '行首' : '行尾'}` : '已收起' }}
                </span>
            </div>
            <template #start>
                <button
                    class="swipe-action-controlled__action"
                    type="button"
                >
                    完成
                </button>
            </template>
            <template #end>
                <button
                    class="swipe-action-controlled__action swipe-action-controlled__action--danger"
                    type="button"
                >
                    删除
                </button>
            </template>
        </CaomeiSwipeAction>

        <button
            class="swipe-action-controlled__toggle"
            type="button"
            @click="toggle"
        >
            {{ open ? '收起' : '展开行尾动作' }}
        </button>
    </div>
</template>

<style scoped>
.swipe-action-controlled {
    display: grid;
    gap: var(--caomei-space-2);
}

.swipe-action-controlled__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--caomei-space-3);
    min-height: 56px;
    padding: 0 var(--caomei-space-3);
    border: 1px solid var(--caomei-color-border);
    background: var(--caomei-color-bg);
}

.swipe-action-controlled__item {
    border-radius: var(--caomei-radius-md);
}

.swipe-action-controlled__state {
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}

.swipe-action-controlled__action {
    min-width: 72px;
    border: 0;
    background: var(--caomei-color-success);
    color: #fff;
    font: inherit;
    cursor: pointer;
}

.swipe-action-controlled__action--danger {
    background: var(--caomei-color-danger);
}

.swipe-action-controlled__toggle {
    justify-self: start;
    padding: var(--caomei-space-1) var(--caomei-space-3);
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
    background: var(--caomei-color-bg);
    color: var(--caomei-color-text);
    font: inherit;
    cursor: pointer;
}
</style>
