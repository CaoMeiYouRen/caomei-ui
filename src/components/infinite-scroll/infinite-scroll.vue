<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { CaomeiButton } from '../button'
import { CaomeiProgressSpinner } from '../progress-spinner'
import type { InfiniteScrollEmits, InfiniteScrollProps, InfiniteScrollState } from './types'

defineOptions({ name: 'CaomeiInfiniteScroll' })

const props = withDefaults(defineProps<InfiniteScrollProps>(), {
    loading: false,
    finished: false,
    error: false,
    disabled: false,
    rootMargin: '0px 0px 200px 0px',
    root: null,
    loadingText: undefined,
    finishedText: undefined,
    errorText: undefined,
    retryText: undefined,
})

const emit = defineEmits<InfiniteScrollEmits>()
const locale = useLocale()

const sentinelRef = ref<HTMLElement | null>(null)
const loadPending = ref(false)
let observer: IntersectionObserver | undefined
let unmounted = false

const state = computed<InfiniteScrollState>(() => {
    if (props.error) {
        return 'error'
    }
    if (props.loading) {
        return 'loading'
    }
    if (props.finished) {
        return 'finished'
    }
    return 'idle'
})

const canLoad = computed(() => !props.disabled && !props.loading && !props.finished && !props.error)

const text = computed(() => {
    if (state.value === 'loading') {
        return props.loadingText ?? locale.value.infiniteScroll.loading
    }
    if (state.value === 'finished') {
        return props.finishedText ?? locale.value.infiniteScroll.finished
    }
    if (state.value === 'error') {
        return props.errorText ?? locale.value.infiniteScroll.error
    }
    return ''
})

const retryLabel = computed(() => props.retryText ?? locale.value.infiniteScroll.retry)

function disconnect(): void {
    observer?.disconnect()
    observer = undefined
}

/** 重新观察哨兵：状态从 loading 回到 idle 后，若仍处于视口内需要再触发一次 */
function emitLoad(): void {
    if (!canLoad.value || loadPending.value) {
        return
    }
    loadPending.value = true
    emit('load')
    // 父级未在下一拍进入 loading 时允许重新触发，避免哨兵持续可见却永久沉默
    void nextTick(() => {
        if (!props.loading) {
            loadPending.value = false
        }
    })
}

function reconnect(): void {
    const sentinel = sentinelRef.value
    if (unmounted || !sentinel || props.disabled || typeof IntersectionObserver === 'undefined') {
        disconnect()
        return
    }
    disconnect()
    observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting) && canLoad.value) {
            emitLoad()
        }
    }, {
        root: props.root,
        rootMargin: props.rootMargin,
    })
    observer.observe(sentinel)
}

function onRetry(): void {
    if (props.disabled) {
        return
    }
    emit('retry')
}

watch(
    () => [props.loading, props.finished, props.error, props.disabled, props.root, props.rootMargin] as const,
    () => {
        if (props.disabled) {
            disconnect()
            return
        }
        void nextTick(reconnect)
    },
)

onMounted(reconnect)

onBeforeUnmount(() => {
    unmounted = true
    disconnect()
})
</script>

<template>
    <div
        class="caomei-infinite-scroll"
        :data-state="state"
        :data-disabled="disabled || undefined"
    >
        <slot />
        <div
            class="caomei-infinite-scroll__status"
            role="status"
            aria-live="polite"
        >
            <template v-if="state === 'loading'">
                <slot name="loading">
                    <CaomeiProgressSpinner size="sm" />
                    <span class="caomei-infinite-scroll__text">{{ text }}</span>
                </slot>
            </template>
            <template v-else-if="state === 'error'">
                <slot name="error">
                    <span class="caomei-infinite-scroll__text">{{ text }}</span>
                    <CaomeiButton
                        class="caomei-infinite-scroll__retry"
                        variant="ghost"
                        size="sm"
                        :disabled="disabled"
                        @click="onRetry"
                    >
                        {{ retryLabel }}
                    </CaomeiButton>
                </slot>
            </template>
            <template v-else-if="state === 'finished'">
                <slot name="finished">
                    <span class="caomei-infinite-scroll__text">{{ text }}</span>
                </slot>
            </template>
        </div>
        <div
            ref="sentinelRef"
            class="caomei-infinite-scroll__sentinel"
            aria-hidden="true"
        />
    </div>
</template>

<style scoped>
/*
  `--caomei-infinite-scroll-*` 只作为覆盖钩子（消费处带默认回退值）。
  哨兵高度 1px、无布局影响；是否加载由 IntersectionObserver 决定，组件不接管滚动容器。
*/
.caomei-infinite-scroll {
    box-sizing: border-box;
    width: 100%;
}

.caomei-infinite-scroll__status {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--caomei-space-2);
    min-height: var(--caomei-infinite-scroll-status-height, 0);
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
}

.caomei-infinite-scroll__text {
    text-align: center;
}

.caomei-infinite-scroll__retry {
    min-height: 24px;
}

.caomei-infinite-scroll__sentinel {
    width: 100%;
    height: 1px;
}
</style>
