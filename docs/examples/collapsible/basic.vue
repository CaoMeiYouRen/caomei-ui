<script setup lang="ts">
import { CaomeiCollapsible } from '@/components/collapsible'
</script>

<template>
    <CaomeiCollapsible label="版本说明">
        <template #trigger>
            版本说明
        </template>
        <p class="collapsible-demo__content">
            caomei-ui 按阶段交付，当前阶段为门禁收口与两个 additive 功能；不发布新版本。
        </p>
    </CaomeiCollapsible>
</template>

<style scoped>
.collapsible-demo__content {
    margin: 0;
    color: var(--caomei-color-text-muted);
}
</style>
