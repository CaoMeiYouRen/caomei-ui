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
            placeholder="搜索任务"
            @search="onSearch"
            @clear="onReset"
            @cancel="onReset"
        >
            <template #empty>
                暂无最近搜索
            </template>
        </CaomeiSearchBar>
        <p
            v-if="state === 'empty'"
            class="demo-hint"
            role="status"
        >
            请输入关键词后再搜索
        </p>
        <p
            v-else-if="state === 'done'"
            class="demo-hint"
            role="status"
        >
            正在搜索：{{ submitted }}
        </p>
        <CaomeiSearchBar
            model-value="禁用状态"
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
