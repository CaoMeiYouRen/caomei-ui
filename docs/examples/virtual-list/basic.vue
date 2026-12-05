<script setup lang="ts">
import { computed, ref } from 'vue'
import { CaomeiButton } from '@/components/button'
import { CaomeiVirtualList } from '@/components/virtual-list'

const rows = Array.from({ length: 1000 }, (_, index) => `任务 ${index + 1}`)
const cleared = ref(false)
const items = computed(() => (cleared.value ? [] : rows))
</script>

<template>
    <div class="demo-column">
        <CaomeiVirtualList
            aria-label="任务列表"
            :items="items"
            :item-height="44"
            height="16rem"
        >
            <template #default="{item, index}">
                <div class="demo-row">
                    <span class="demo-row__index">#{{ index + 1 }}</span>
                    <span>{{ item }}</span>
                </div>
            </template>
        </CaomeiVirtualList>
        <CaomeiButton
            variant="secondary"
            @click="cleared = !cleared"
        >
            {{ cleared ? '恢复数据' : '清空数据' }}
        </CaomeiButton>
    </div>
</template>

<style scoped>
.demo-column {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    width: 100%;
    max-width: 420px;
}

.demo-row {
    display: flex;
    align-items: center;
    box-sizing: border-box;
    gap: 12px;
    height: 44px;
    padding: 0 12px;
    border-bottom: 1px solid var(--caomei-color-border);
}

.demo-row__index {
    color: var(--caomei-color-text-muted);
    font-variant-numeric: tabular-nums;
}
</style>
