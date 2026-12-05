<script setup lang="ts" generic="T">
import { computed, isRef, ref, watch } from 'vue'
import {
    ScrollAreaRoot,
    ScrollAreaScrollbar,
    ScrollAreaThumb,
    ScrollAreaViewport,
    ScrollAreaVirtualizer,
} from 'reka-ui'
import { useLocale } from '../../composables/use-locale'
import type {
    VirtualListItem,
    VirtualListProps,
    VirtualListScrollOptions,
    VirtualListVirtualizer,
} from './types'

defineOptions({ name: 'CaomeiVirtualList' })

const props = withDefaults(defineProps<VirtualListProps<T>>(), {
    itemHeight: 28,
    overscan: 12,
    height: '20rem',
    horizontal: false,
    empty: false,
    emptyText: undefined,
    scrollbar: 'hover',
})

defineSlots<{
    /** 行内容；根必须是单个元素（Reka 只克隆首个非符号节点并注入定位样式） */
    default?: (props: {
        item: T
        index: number
        virtualItem: VirtualListItem
        measureElement: (element: unknown) => void
    }) => unknown
    /** 自定义空态，替换 `emptyText` */
    empty?: () => unknown
}>()

const messages = useLocale()

const emptyLabel = computed(() => props.emptyText ?? messages.value.dataView.empty)
const isEmpty = computed(() => props.empty || props.items.length === 0)

/** 视口高度：数字按 px，字符串原样（支持 `rem` / `vh` / `calc()`） */
const rootStyle = computed(() => ({
    height: typeof props.height === 'number' ? `${props.height}px` : props.height,
}))

/** 行高来源：数字交给 Reka 自动重测；回调原样透传，由本组件的 watch 触发重测 */
const estimateSizeProp = computed<number | ((index: number) => number)>(() => {
    if (typeof props.estimateSize === 'number') {
        return props.estimateSize
    }
    return props.estimateSize ?? props.itemHeight
})

/** `ScrollAreaVirtualizer` 暴露的实例（`defineExpose({ virtualizer })`，经 proxyRefs 解包） */
type VirtualizerHost = { virtualizer?: unknown } | null

const virtualizerRef = ref<VirtualizerHost>(null)

function resolveVirtualizer(raw: unknown): VirtualListVirtualizer | undefined {
    const candidate = isRef(raw) ? raw.value : raw
    if (!candidate || typeof candidate !== 'object') {
        return undefined
    }
    const maybe = candidate as Partial<VirtualListVirtualizer>
    return typeof maybe.measure === 'function' ? (candidate as VirtualListVirtualizer) : undefined
}

function getVirtualizer(): VirtualListVirtualizer | undefined {
    return resolveVirtualizer(virtualizerRef.value?.virtualizer)
}

/**
 * 为插槽提供稳定的 `measureElement` 引用：同一虚拟化器复用同一函数，
 * 避免函数身份每次渲染变化导致 Vue 反复解绑 / 重绑 ref。
 */
const measureRefs = new WeakMap<object, (element: unknown) => void>()

function measureElementOf(virtualizer: VirtualListVirtualizer): (element: unknown) => void {
    const cached = measureRefs.get(virtualizer)
    if (cached) {
        return cached
    }
    const measure = (element: unknown): void => {
        if (typeof Element !== 'undefined' && element instanceof Element) {
            virtualizer.measureElement(element)
        }
    }
    measureRefs.set(virtualizer, measure)
    return measure
}

/** 行高变化（含 `data-density` 切换后使用方换传新值）后重新测量 */
watch(
    [(): number => props.itemHeight, (): number | ((index: number) => number) | undefined => props.estimateSize],
    () => {
        getVirtualizer()?.measure()
    },
    { flush: 'post' },
)

function measure(): void {
    getVirtualizer()?.measure()
}

function scrollToIndex(index: number, options?: VirtualListScrollOptions): void {
    getVirtualizer()?.scrollToIndex(index, options)
}

function scrollToOffset(offset: number, options?: VirtualListScrollOptions): void {
    getVirtualizer()?.scrollToOffset(offset, options)
}

function getVirtualItems(): VirtualListItem[] {
    return getVirtualizer()?.getVirtualItems() ?? []
}

function getTotalSize(): number {
    return getVirtualizer()?.getTotalSize() ?? 0
}

defineExpose({
    /** 底层虚拟化器（`measure` / `scrollToIndex` / `measureElement` 等） */
    getVirtualizer,
    measure,
    scrollToIndex,
    scrollToOffset,
    getVirtualItems,
    getTotalSize,
})
</script>

<template>
    <ScrollAreaRoot
        class="caomei-virtual-list"
        role="group"
        :type="scrollbar"
        :style="rootStyle"
    >
        <ScrollAreaViewport
            class="caomei-virtual-list__viewport"
            :style="{width: '100%', height: '100%'}"
        >
            <ScrollAreaVirtualizer
                v-if="!isEmpty"
                ref="virtualizerRef"
                :options="props.items as T[]"
                :overscan="overscan"
                :estimate-size="estimateSizeProp"
                :horizontal="horizontal"
            >
                <template #default="{option, virtualItem, virtualizer}">
                    <slot
                        :item="option as T"
                        :index="virtualItem.index"
                        :virtual-item="virtualItem as VirtualListItem"
                        :measure-element="measureElementOf(virtualizer as VirtualListVirtualizer)"
                    />
                </template>
            </ScrollAreaVirtualizer>
        </ScrollAreaViewport>
        <div
            v-if="isEmpty"
            class="caomei-virtual-list__empty"
            role="status"
        >
            <slot name="empty">
                {{ emptyLabel }}
            </slot>
        </div>
        <ScrollAreaScrollbar
            :key="horizontal ? 'horizontal' : 'vertical'"
            class="caomei-virtual-list__scrollbar"
            :orientation="horizontal ? 'horizontal' : 'vertical'"
        >
            <ScrollAreaThumb class="caomei-virtual-list__thumb" />
        </ScrollAreaScrollbar>
    </ScrollAreaRoot>
</template>

<style scoped>
.caomei-virtual-list {
    position: relative;
    box-sizing: border-box;
    width: 100%;
    overflow: hidden;
    border: 1px solid var(--caomei-virtual-list-border, var(--caomei-color-border));
    border-radius: var(--caomei-radius-md);
    color: var(--caomei-color-text);
    font-family: var(--caomei-font-sans);
    font-size: var(--caomei-font-size-md);
}

.caomei-virtual-list__empty {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    padding: var(--caomei-space-4) var(--caomei-space-3);
    background: var(--caomei-virtual-list-empty-bg, var(--caomei-color-bg));
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
    text-align: center;
}

.caomei-virtual-list__scrollbar {
    display: flex;
    padding: 2px;
    touch-action: none;
    user-select: none;
}

.caomei-virtual-list__scrollbar[data-orientation='vertical'] {
    width: var(--caomei-virtual-list-scrollbar-size, 8px);
}

.caomei-virtual-list__scrollbar[data-orientation='horizontal'] {
    flex-direction: column;
    height: var(--caomei-virtual-list-scrollbar-size, 8px);
}

.caomei-virtual-list__thumb {
    position: relative;
    flex: 1;
    border-radius: calc(var(--caomei-virtual-list-scrollbar-size, 8px) / 2);
    background: var(--caomei-virtual-list-thumb, color-mix(in srgb, var(--caomei-color-text-muted) 60%, transparent));
}
</style>
