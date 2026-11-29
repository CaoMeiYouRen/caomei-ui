<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiDatePicker } from '@/components/date-picker'

const value = ref<[Date, Date] | null>([new Date(2024, 0, 1), new Date(2025, 0, 1)])
</script>

<template>
    <div class="granular-range-demo">
        <CaomeiDatePicker
            v-model="value"
            selection-mode="year-range"
            label="Reporting year range"
        />
        <p class="granular-range-demo__hint">
            {{ value ? `${value[0].getFullYear()} to ${value[1].getFullYear()}` : 'No selection' }}
        </p>
    </div>
</template>

<style scoped>
.granular-range-demo {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-2);
}

.granular-range-demo__hint {
    margin: 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
