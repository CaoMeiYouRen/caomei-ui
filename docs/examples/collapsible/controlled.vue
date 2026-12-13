<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiButton } from '@/components/button'
import { CaomeiCollapsible } from '@/components/collapsible'

const open = ref(false)
</script>

<template>
    <div class="collapsible-controlled">
        <CaomeiButton
            size="sm"
            variant="secondary"
            @click="open = !open"
        >
            {{ open ? '收起' : '展开' }}
        </CaomeiButton>
        <CaomeiCollapsible
            v-model:open="open"
            label="筛选条件"
        >
            <template #trigger>
                筛选条件
            </template>
            <p class="collapsible-controlled__content">
                当前状态：{{ open ? '已展开' : '已收起' }}。
            </p>
        </CaomeiCollapsible>
    </div>
</template>

<style scoped>
.collapsible-controlled {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-2);
}

.collapsible-controlled__content {
    margin: 0;
    color: var(--caomei-color-text-muted);
}
</style>
