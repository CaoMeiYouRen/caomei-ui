<script setup lang="ts">
import { CaomeiCollapsible } from '@/components/collapsible'
</script>

<template>
    <CaomeiCollapsible
        disabled
        label="Unavailable settings"
    >
        <template #trigger>
            <span class="collapsible-disabled__title">Unavailable settings</span>
        </template>
        <p class="collapsible-disabled__content">
            This region cannot be expanded right now.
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
