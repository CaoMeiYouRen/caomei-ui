<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiCombobox } from '@/components/combobox'

const small = ref<string | null>(null)
const medium = ref<string | null>(null)
const large = ref<string | null>(null)
const fruits = [
    { label: 'Apple', value: 'apple' },
    { label: 'Banana', value: 'banana' },
    { label: 'Cherry', value: 'cherry' },
]
</script>

<template>
    <div class="combobox-demo">
        <CaomeiCombobox
            v-model="small"
            :options="fruits"
            size="sm"
            label="Small"
            placeholder="Small"
        />
        <CaomeiCombobox
            v-model="medium"
            :options="fruits"
            label="Default"
            placeholder="Default"
        />
        <CaomeiCombobox
            v-model="large"
            :options="fruits"
            size="lg"
            label="Large"
            placeholder="Large"
        />
        <CaomeiCombobox
            :options="fruits"
            label="Disabled"
            disabled
            placeholder="Disabled"
        />
    </div>
</template>

<style scoped>
.combobox-demo {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-3);
    max-width: 20rem;
}
</style>
