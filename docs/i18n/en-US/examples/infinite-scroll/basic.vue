<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { CaomeiInfiniteScroll } from '@/components/infinite-scroll'

const items = ref(Array.from({ length: 8 }, (_, index) => `Task ${index + 1}`))
const scroller = ref<HTMLElement | null>(null)
const loading = ref(false)
const finished = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

function onLoad(): void {
    if (loading.value || finished.value) {
        return
    }
    loading.value = true
    timer = setTimeout(() => {
        const start = items.value.length
        items.value.push(...Array.from({ length: 6 }, (_, index) => `Task ${start + index + 1}`))
        loading.value = false
        finished.value = items.value.length >= 26
    }, 600)
}

onBeforeUnmount(() => {
    if (timer !== undefined) {
        clearTimeout(timer)
    }
})
</script>

<template>
    <div ref="scroller" class="infinite-scroll-demo__scroller">
        <CaomeiInfiniteScroll
            :root="scroller"
            :loading="loading"
            :finished="finished"
            @load="onLoad"
        >
            <ul class="infinite-scroll-demo__list">
                <li
                    v-for="item in items"
                    :key="item"
                >
                    {{ item }}
                </li>
            </ul>
        </CaomeiInfiniteScroll>
    </div>
</template>

<style scoped>
.infinite-scroll-demo__scroller {
    max-height: 240px;
    overflow-y: auto;
    border: 1px solid var(--caomei-color-border);
    border-radius: var(--caomei-radius-md);
}

.infinite-scroll-demo__list {
    display: grid;
    gap: var(--caomei-space-2);
    margin: 0;
    padding: var(--caomei-space-3);
    list-style: none;
}

.infinite-scroll-demo__list li {
    padding: var(--caomei-space-2) var(--caomei-space-3);
    border-radius: var(--caomei-radius-sm);
    background: var(--caomei-color-bg-elevated);
}
</style>
