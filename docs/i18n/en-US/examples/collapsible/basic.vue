<script setup lang="ts">
import { CaomeiCollapsible } from '@/components/collapsible'
</script>

<template>
    <CaomeiCollapsible label="Release notes">
        <template #trigger>
            <span class="collapsible-demo__title">Release notes</span>
        </template>
        <p class="collapsible-demo__content">
            caomei-ui ships in stages. The current stage closes gates and adds two additive features; no new release.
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
