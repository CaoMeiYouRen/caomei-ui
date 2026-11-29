<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiButton } from '@/components/button'
import { CaomeiCollapsible } from '@/components/collapsible'

const open = ref(false)
</script>

<template>
    <div class="collapsible-controlled">
        <CaomeiButton
            size="sm"
            variant="secondary"
            @click="open = !open"
        >
            {{ open ? 'Collapse' : 'Expand' }}
        </CaomeiButton>
        <CaomeiCollapsible
            v-model:open="open"
            label="Filters"
        >
            <template #trigger>
                <span class="collapsible-controlled__title">Filters</span>
            </template>
            <p class="collapsible-controlled__content">
                Current state: {{ open ? 'expanded' : 'collapsed' }}.
            </p>
        </CaomeiCollapsible>
    </div>
</template>

<style scoped>
.collapsible-controlled {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-2);
}

.collapsible-controlled__title {
    padding: var(--caomei-space-2) 0;
    font-weight: 600;
}

.collapsible-controlled__content {
    margin: 0;
    padding: var(--caomei-space-2) 0 var(--caomei-space-3);
    color: var(--caomei-color-text-muted);
}
</style>
