<script setup lang="ts">
import { CaomeiCollapsible } from '@/components/collapsible'
</script>

<template>
    <CaomeiCollapsible
        disabled
        label="不可用设置"
    >
        <template #trigger>
            <span class="collapsible-disabled__title">不可用设置</span>
        </template>
        <p class="collapsible-disabled__content">
            该区域当前不可展开。
        </p>
    </CaomeiCollapsible>
</template>

<style scoped>
.collapsible-disabled__title {
    padding: var(--caomei-space-2) 0;
    font-weight: 600;
}

.collapsible-disabled__content {
    margin: 0;
    padding: var(--caomei-space-2) 0 var(--caomei-space-3);
    color: var(--caomei-color-text-muted);
}
</style>
