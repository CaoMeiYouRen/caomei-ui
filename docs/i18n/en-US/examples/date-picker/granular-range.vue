<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiDatePicker } from '@/components/date-picker'

const value = ref<[Date, Date] | null>([new Date(2026, 0, 1), new Date(2026, 2, 1)])
</script>

<template>
    <div class="granular-range-demo">
        <CaomeiDatePicker
            v-model="value"
            selection-mode="month-range"
            label="Reporting month range"
        />
        <p class="granular-range-demo__hint">
            {{ value ? `${value[0].getFullYear()}-${value[0].getMonth() + 1} to ${value[1].getFullYear()}-${value[1].getMonth() + 1}` : 'No selection' }}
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
