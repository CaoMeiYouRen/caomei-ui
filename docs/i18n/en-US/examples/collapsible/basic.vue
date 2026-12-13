<script setup lang="ts">
import { CaomeiCollapsible } from '@/components/collapsible'
</script>

<template>
    <CaomeiCollapsible label="Release notes">
        <template #trigger>
            Release notes
        </template>
        <p class="collapsible-demo__content">
            caomei-ui ships in stages. The current stage closes gates and adds two additive features; no new release.
        </p>
    </CaomeiCollapsible>
</template>

<style scoped>
.collapsible-demo__content {
    margin: 0;
    color: var(--caomei-color-text-muted);
}
</style>
