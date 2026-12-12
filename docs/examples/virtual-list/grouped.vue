<script setup lang="ts">
import { computed } from 'vue'
import { CaomeiVirtualList, type VirtualListGroup } from '@/components/virtual-list'

/** 10 组 × 100 条 = 1000 条：只渲染可视窗口附近的扁平行。 */
const groups = computed<VirtualListGroup<{ id: number, title: string }>[]>(() =>
    Array.from({ length: 10 }, (_, groupIndex) => ({
        key: `group-${groupIndex}`,
        label: `分组 ${groupIndex + 1}`,
        items: Array.from({ length: 100 }, (_, itemIndex) => ({
            id: groupIndex * 100 + itemIndex,
            title: `条目 ${groupIndex * 100 + itemIndex + 1}`,
        })),
    })),
)
</script>

<template>
    <CaomeiVirtualList
        aria-label="分组虚拟列表"
        :groups="groups"
        :item-height="32"
        :group-header-height="36"
        height="18rem"
    >
        <template #default="{item, index}">
            <div class="grouped-row">
                <span class="grouped-row__index">{{ index + 1 }}</span>
                {{ item.title }}
            </div>
        </template>
        <template #group-header="{group}">
            <div class="grouped-header">
                {{ group.label }}
            </div>
        </template>
    </CaomeiVirtualList>
</template>

<style scoped>
.grouped-row {
    display: flex;
    align-items: center;
    gap: 8px;
    box-sizing: border-box;
    height: 32px;
    padding: 0 12px;
    border-bottom: 1px solid var(--caomei-color-border);
    font-size: 13px;
}

.grouped-row__index {
    color: var(--caomei-color-text-muted);
    font-variant-numeric: tabular-nums;
}

.grouped-header {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    height: 36px;
    padding: 0 12px;
    border-bottom: 1px solid var(--caomei-color-border);
    background: var(--caomei-color-bg-elevated);
    color: var(--caomei-color-text-muted);
    font-size: 12px;
    font-weight: 600;
}
</style>
