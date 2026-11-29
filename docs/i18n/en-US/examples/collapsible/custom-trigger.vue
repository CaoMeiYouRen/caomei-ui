<script setup lang="ts">
import { CaomeiCollapsible } from '@/components/collapsible'
import { CaomeiTag } from '@/components/tag'
</script>

<template>
    <CaomeiCollapsible
        :unmount-on-hide="false"
        label="Release checklist"
    >
        <template #trigger>
            <span class="collapsible-custom__row">
                <span class="collapsible-custom__title">Release checklist</span>
                <CaomeiTag size="sm">3 items</CaomeiTag>
            </span>
        </template>
        <ul class="collapsible-custom__list">
            <li>Quality gates pass</li>
            <li>Audit approved</li>
            <li>Docs synced</li>
        </ul>
    </CaomeiCollapsible>
</template>

<style scoped>
.collapsible-custom__row {
    display: flex;
    align-items: center;
    gap: var(--caomei-space-2);
    padding: var(--caomei-space-2) 0;
    font-weight: 600;
}

.collapsible-custom__title {
    flex: 1;
}

.collapsible-custom__list {
    margin: 0;
    padding: var(--caomei-space-2) 0 var(--caomei-space-3) var(--caomei-space-4);
    color: var(--caomei-color-text-muted);
}
</style>
