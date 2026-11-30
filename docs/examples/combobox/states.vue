<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiCombobox } from '@/components/combobox'

const small = ref<string | null>(null)
const medium = ref<string | null>(null)
const large = ref<string | null>(null)
const fruits = [
    { label: '苹果', value: 'apple' },
    { label: '香蕉', value: 'banana' },
    { label: '樱桃', value: 'cherry' },
]
</script>

<template>
    <div class="combobox-demo">
        <CaomeiCombobox
            v-model="small"
            :options="fruits"
            size="sm"
            label="小尺寸"
            placeholder="小尺寸"
        />
        <CaomeiCombobox
            v-model="medium"
            :options="fruits"
            label="默认尺寸"
            placeholder="默认尺寸"
        />
        <CaomeiCombobox
            v-model="large"
            :options="fruits"
            size="lg"
            label="大尺寸"
            placeholder="大尺寸"
        />
        <CaomeiCombobox
            :options="fruits"
            label="禁用"
            disabled
            placeholder="禁用"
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
