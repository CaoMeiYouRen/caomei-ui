<script setup lang="ts">
import { computed, ref } from 'vue'
import { CaomeiSwitch } from '@/components/switch'
import { CaomeiVirtualList } from '@/components/virtual-list'

const messages = Array.from({ length: 200 }, (_, index) => ({
    id: index + 1,
    title: `Record ${index + 1}`,
    body: 'Content-sized rows are measured by measureElement; the estimate only covers rows that are not mounted yet. '.repeat((index % 3) + 1),
}))

const compact = ref(false)
const estimateSize = computed<() => number>(() => (): number => (compact.value ? 56 : 80))
</script>

<template>
    <div class="demo-column">
        <label class="demo-toggle">
            <CaomeiSwitch v-model="compact" />
            Compact rows
        </label>
        <CaomeiVirtualList
            aria-label="Message list"
            :items="messages"
            :estimate-size="estimateSize"
            height="18rem"
        >
            <template #default="{item, measureElement}">
                <article
                    :ref="measureElement"
                    class="demo-card"
                    :class="{'demo-card--compact': compact}"
                >
                    <strong>{{ item.title }}</strong>
                    <p>{{ item.body }}</p>
                </article>
            </template>
        </CaomeiVirtualList>
    </div>
</template>

<style scoped>
.demo-column {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    width: 100%;
    max-width: 420px;
}

.demo-toggle {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}

.demo-card {
    box-sizing: border-box;
    padding: 12px;
    border-bottom: 1px solid var(--caomei-color-border);
}

.demo-card--compact {
    padding: 6px 12px;
}

.demo-card p {
    margin: 4px 0 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
    line-height: 1.5;
}
</style>
