<script setup lang="ts">
import { CaomeiCollapsible } from '@/components/collapsible'
</script>

<template>
    <CaomeiCollapsible label="版本说明">
        <template #trigger>
            <span class="collapsible-demo__title">版本说明</span>
        </template>
        <p class="collapsible-demo__content">
            caomei-ui 按阶段交付，当前阶段为门禁收口与两个 additive 功能；不发布新版本。
        </p>
    </CaomeiCollapsible>
</template>

<style scoped>
.collapsible-demo__title {
    padding: var(--caomei-space-2) 0;
    font-weight: 600;
}

.collapsible-demo__content {
    margin: 0;
    padding: var(--caomei-space-2) 0 var(--caomei-space-3);
    color: var(--caomei-color-text-muted);
}
</style>
