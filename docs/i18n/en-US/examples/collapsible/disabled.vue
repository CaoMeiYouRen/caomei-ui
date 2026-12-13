<script setup lang="ts">
import { CaomeiCollapsible } from '@/components/collapsible'
</script>

<template>
    <CaomeiCollapsible
        disabled
        label="Unavailable settings"
    >
        <template #trigger>
            Unavailable settings
        </template>
        <p class="collapsible-disabled__content">
            This region cannot be expanded right now.
        </p>
    </CaomeiCollapsible>
</template>

<style scoped>
.collapsible-disabled__content {
    margin: 0;
    color: var(--caomei-color-text-muted);
}
</style>
