<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { CaomeiPullRefresh } from '@/components/pull-refresh'

const refreshing = ref(false)
const count = ref(3)
let timer: ReturnType<typeof setTimeout> | undefined

function onRefresh(): void {
    timer = setTimeout(() => {
        count.value += 1
        refreshing.value = false
    }, 900)
}

onBeforeUnmount(() => {
    if (timer !== undefined) {
        clearTimeout(timer)
    }
})
</script>

<template>
    <CaomeiPullRefresh
        v-model:refreshing="refreshing"
        class="pull-refresh-demo"
        @refresh="onRefresh"
    >
        <ul class="pull-refresh-demo__list">
            <li
                v-for="index in count"
                :key="index"
            >
                Task {{ index }}
            </li>
        </ul>
    </CaomeiPullRefresh>
</template>

<style scoped>
.pull-refresh-demo {
    max-height: 240px;
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
}

.pull-refresh-demo__list {
    display: grid;
    gap: var(--caomei-space-2);
    margin: 0;
    padding: var(--caomei-space-3);
    list-style: none;
}

.pull-refresh-demo__list li {
    padding: var(--caomei-space-2) var(--caomei-space-3);
    border-radius: var(--caomei-radius-sm);
    background: var(--caomei-color-bg-elevated);
}
</style>
