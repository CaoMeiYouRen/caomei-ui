<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiActionSheet, type ActionSheetGroup } from '@/components/action-sheet'
import { CaomeiButton } from '@/components/button'

const open = ref(false)
const size = ref<'sm' | 'md' | 'lg'>('md')
const height = ref<string | number | undefined>(undefined)
const label = ref('')

const groups: ActionSheetGroup[] = [
    {
        label: 'File',
        items: [
            { label: 'Rename', value: 'rename' },
            { label: 'Copy link', value: 'copy' },
            { label: 'Delete', value: 'delete', danger: true, description: 'Cannot be undone' },
        ],
    },
]

function show(tier: 'sm' | 'md' | 'lg', custom?: string | number): void {
    size.value = tier
    height.value = custom
    label.value = custom === undefined ? `${tier} tier` : `${tier} tier + ${custom}`
    open.value = true
}
</script>

<template>
    <div class="demo-column">
        <div class="demo-row">
            <CaomeiButton @click="show('sm')">
                sm 320px
            </CaomeiButton>
            <CaomeiButton @click="show('md')">
                md 420px
            </CaomeiButton>
            <CaomeiButton @click="show('lg')">
                lg 560px
            </CaomeiButton>
            <CaomeiButton @click="show('md', '60vh')">
                Custom 60vh
            </CaomeiButton>
        </div>
        <p class="demo-hint">
            Current: {{ label || '—' }}
        </p>

        <CaomeiActionSheet
            v-model:open="open"
            title="Height tiers"
            :description="label"
            :size="size"
            :height="height"
            :groups="groups"
        />
    </div>
</template>

<style scoped>
.demo-column {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.demo-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.demo-hint {
    margin: 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
