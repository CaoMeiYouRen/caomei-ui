<script setup lang="ts">
import { CaomeiCollapsible } from '@/components/collapsible'
</script>

<template>
    <CaomeiCollapsible
        disabled
        label="不可用设置"
    >
        <template #trigger>
            不可用设置
        </template>
        <p class="collapsible-disabled__content">
            该区域当前不可展开。
        </p>
    </CaomeiCollapsible>
</template>

<style scoped>
.collapsible-disabled__content {
    margin: 0;
    color: var(--caomei-color-text-muted);
}
</style>
