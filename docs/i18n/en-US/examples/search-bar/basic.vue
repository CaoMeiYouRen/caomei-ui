<script setup lang="ts">
import { ref } from 'vue'
import { CaomeiSearchBar } from '@/components/search-bar'

const keyword = ref('')
const submitted = ref('')
const state = ref<'idle' | 'empty' | 'done'>('idle')

function onSearch(value: string): void {
    submitted.value = value
    state.value = value.trim() ? 'done' : 'empty'
}

function onReset(): void {
    submitted.value = ''
    state.value = 'idle'
}
</script>

<template>
    <div class="demo-column">
        <CaomeiSearchBar
            v-model="keyword"
            placeholder="Search tasks"
            @search="onSearch"
            @clear="onReset"
            @cancel="onReset"
        >
            <template #empty>
                No recent searches
            </template>
        </CaomeiSearchBar>
        <p
            v-if="state === 'empty'"
            class="demo-hint"
            role="status"
        >
            Enter a keyword before searching
        </p>
        <p
            v-else-if="state === 'done'"
            class="demo-hint"
            role="status"
        >
            Searching: {{ submitted }}
        </p>
        <CaomeiSearchBar
            model-value="Disabled"
            disabled
        />
    </div>
</template>

<style scoped>
.demo-column {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    max-width: 420px;
}

.demo-hint {
    margin: 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
