<script setup lang="ts">
import { computed, ref } from 'vue'
import { CaomeiSearchBar } from '@/components/search-bar'

const keyword = ref('')
const submitted = ref('')
const state = ref<'idle' | 'empty' | 'done'>('idle')

function submit(value: string): void {
    const text = value.trim()
    if (!text) {
        state.value = 'empty'
        submitted.value = ''
        return
    }
    state.value = 'done'
    submitted.value = text
}

function reset(): void {
    keyword.value = ''
    state.value = 'idle'
    submitted.value = ''
}

const showCancel = computed(() => keyword.value.trim().length > 0)
</script>

<template>
    <div
        class="search-demo"
        data-density="touch"
    >
        <CaomeiSearchBar
            v-model="keyword"
            :show-cancel="showCancel"
            placeholder="Search"
            @search="submit"
            @clear="reset"
            @cancel="reset"
        />
        <p
            v-if="state === 'empty'"
            class="search-demo__hint"
            role="status"
        >
            Enter a keyword before searching
        </p>
        <p
            v-else-if="state === 'done'"
            class="search-demo__hint"
            role="status"
        >
            Searching: {{ submitted }}
        </p>
    </div>
</template>

<style scoped>
.search-demo {
    display: flex;
    flex-direction: column;
    gap: var(--caomei-space-2);
    width: 100%;
    max-width: 420px;
}

.search-demo__hint {
    margin: 0;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}
</style>
