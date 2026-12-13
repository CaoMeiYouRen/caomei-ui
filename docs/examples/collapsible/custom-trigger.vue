<script setup lang="ts">
import { CaomeiCollapsible } from '@/components/collapsible'
import { CaomeiTag } from '@/components/tag'
</script>

<template>
    <CaomeiCollapsible
        :unmount-on-hide="false"
        label="发布检查"
    >
        <template #trigger>
            <span class="collapsible-custom__title">发布检查</span>
            <CaomeiTag size="sm">
                3 项
            </CaomeiTag>
        </template>
        <ul class="collapsible-custom__list">
            <li>质量门通过</li>
            <li>审计放行</li>
            <li>文档同步</li>
        </ul>
    </CaomeiCollapsible>
</template>

<style scoped>
.collapsible-custom__title {
    flex: 1;
}

.collapsible-custom__list {
    margin: 0;
    padding-left: var(--caomei-space-4);
    color: var(--caomei-color-text-muted);
}
</style>
