<script setup lang="ts" generic="T">
import { computed, getCurrentInstance, isRef, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
    ScrollAreaRoot,
    ScrollAreaScrollbar,
    ScrollAreaThumb,
    ScrollAreaViewport,
    ScrollAreaVirtualizer,
} from 'reka-ui'
import { useLocale } from '../../composables/use-locale'
import { warnDev } from '../../_shared/dev-warn'
import type {
    VirtualListGroup,
    VirtualListItem,
    VirtualListProps,
    VirtualListScrollOptions,
    VirtualListVirtualizer,
} from './types'

defineOptions({ name: 'CaomeiVirtualList' })

const props = withDefaults(defineProps<VirtualListProps<T>>(), {
    items: () => [],
    itemHeight: 28,
    overscan: 12,
    height: '20rem',
    horizontal: false,
    empty: false,
    emptyText: undefined,
    scrollbar: 'hover',
    groups: undefined,
    groupHeaderHeight: 36,
    stickyGroupHeaders: true,
})

defineSlots<{
    /** 行内容；根必须是单个元素（Reka 只克隆首个非符号节点并注入定位样式） */
    default?: (props: {
        item: T
        /** 组内局部下标（平面模式即数据下标） */
        index: number
        virtualItem: VirtualListItem
        measureElement: (element: unknown) => void
    }) => unknown
    /** 分组头内容（仅分组模式）；根必须是单个元素 */
    'group-header'?: (props: {
        group: VirtualListGroup<T>
        groupIndex: number
        virtualItem: VirtualListItem
    }) => unknown
    /** 自定义空态，替换 `emptyText` */
    empty?: () => unknown
}>()

/** 分组模式下扁平化后的行。 */
type GroupedRow<T>
    = | { kind: 'header', group: VirtualListGroup<T>, groupIndex: number, key: string }
        | { kind: 'item', item: T, index: number, groupIndex: number, key: string }

const messages = useLocale()

/** 分组模式：`groups` 存在且非横向；两者同时提供时告警一次并忽略 `groups`。 */
const isGrouped = computed(() => Boolean(props.groups) && !props.horizontal)
const groupedRows = computed<GroupedRow<T>[]>(() => {
    const groups = props.groups
    if (!groups) {
        return []
    }
    const rows: GroupedRow<T>[] = []
    groups.forEach((group, groupIndex) => {
        const groupKey = group.key ?? groupIndex
        rows.push({ kind: 'header', group, groupIndex, key: `g-${groupKey}` })
        group.items.forEach((item, index) => {
            rows.push({ kind: 'item', item, index, groupIndex, key: `i-${groupKey}-${index}` })
        })
    })
    return rows
})
const itemCount = computed(() => isGrouped.value
    ? props.groups?.reduce((total, group) => total + group.items.length, 0) ?? 0
    : props.items.length)

let warnedMixedSource = false
let warnedHorizontalGroups = false
watch(
    [(): boolean => Boolean(props.groups && props.items.length > 0 && !props.horizontal), (): boolean => Boolean(props.groups && props.horizontal)],
    ([mixed, horizontal]) => {
        if (mixed && !warnedMixedSource) {
            warnedMixedSource = true
            warnDev('[CaomeiVirtualList] 同时提供 groups 与 items：分组模式忽略 items。')
        }
        if (horizontal && !warnedHorizontalGroups) {
            warnedHorizontalGroups = true
            warnDev('[CaomeiVirtualList] 横向模式不支持分组：groups 已忽略，请改用 items。')
        }
    },
    { immediate: true },
)

/** 虚拟化数据源：分组模式为扁平行，平面模式保持原 `items` 引用。 */
const virtualOptions = computed(() => (isGrouped.value ? groupedRows.value : props.items))

const emptyLabel = computed(() => props.emptyText ?? messages.value.dataView.empty)
const isEmpty = computed(() => props.empty || itemCount.value === 0)

/** 视口高度：数字按 px，字符串原样（支持 `rem` / `vh` / `calc()`） */
const rootStyle = computed(() => ({
    height: typeof props.height === 'number' ? `${props.height}px` : props.height,
}))

/**
 * 行高来源：数字交给 Reka 自动重测；回调原样透传，由本组件的 watch 触发重测。
 *
 * 分组模式：分组头固定 `groupHeaderHeight`；条目回调用**组内局部下标**（与默认插槽一致）。
 * 用户传入的数字 `estimateSize` 作为条目固定行高，优先于 `itemHeight`。
 */
const estimateSizeProp = computed<number | ((index: number) => number)>(() => {
    if (isGrouped.value) {
        return (rowIndex: number): number => {
            const row = groupedRows.value[rowIndex] as GroupedRow<T> | undefined
            if (row?.kind !== 'item') {
                return props.groupHeaderHeight
            }
            if (typeof props.estimateSize === 'function') {
                return props.estimateSize(row.index)
            }
            return typeof props.estimateSize === 'number' ? props.estimateSize : props.itemHeight
        }
    }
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
    [(): number => props.itemHeight, (): number | ((index: number) => number) | undefined => props.estimateSize, (): number => props.groupHeaderHeight],
    () => {
        getVirtualizer()?.measure()
    },
    { flush: 'post' },
)

/** 分组头粘性：滚动偏移 + 当前虚拟窗口决定顶部浮层（分组模式）。 */
const instance = getCurrentInstance()
const scrollTop = ref(0)
let viewportElement: HTMLElement | null = null

function onScroll(): void {
    scrollTop.value = viewportElement?.scrollTop ?? 0
}

onMounted(() => {
    // 根节点经 `vnode.el` 取得（`ref` 落在 Reka 组件实例上，不能直接 `querySelector`）
    const root = instance?.vnode.el as HTMLElement | null
    viewportElement = root?.querySelector<HTMLElement>('[data-reka-scroll-area-viewport]') ?? null
    viewportElement?.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
})

onBeforeUnmount(() => {
    viewportElement?.removeEventListener('scroll', onScroll)
    viewportElement = null
})

function asHeader(option: unknown): Extract<GroupedRow<T>, { kind: 'header' }> | undefined {
    return (option as GroupedRow<T> | undefined)?.kind === 'header'
        ? option as Extract<GroupedRow<T>, { kind: 'header' }>
        : undefined
}

function asItem(option: unknown): Extract<GroupedRow<T>, { kind: 'item' }> | undefined {
    return (option as GroupedRow<T> | undefined)?.kind === 'item'
        ? option as Extract<GroupedRow<T>, { kind: 'item' }>
        : undefined
}

/**
 * 顶部浮层内容：取当前窗口里第一个「下沿仍在视口下方」的行。
 *
 * - 该行是尚未滚出的分组头 → 浮层隐藏（真实分组头可见，避免重影）；
 * - 该行是条目或已滚出的分组头 → 显示其分组 `label`；无 `label` 时不显示（插槽内容不复制）。
 * 判定只遍历可视窗口（约 20 行），不按总行数扫描。
 */
const stickyHeader = computed<{ key: string, label: string, height: number } | undefined>(() => {
    if (!isGrouped.value || !props.stickyGroupHeaders || isEmpty.value) {
        return undefined
    }
    // 依赖滚动偏移：滚动时重新读取虚拟窗口
    const offset = scrollTop.value
    const virtualizer = getVirtualizer()
    const rows = groupedRows.value
    const windowItems = virtualizer?.getVirtualItems() ?? []
    const first = windowItems.find((item) => (item.end ?? item.start + item.size) > offset)
    if (!first) {
        return undefined
    }
    const row = rows[first.index] as GroupedRow<T> | undefined
    if (!row) {
        return undefined
    }
    if (row.kind === 'header' && first.start >= offset - 0.5) {
        return undefined
    }
    const label = props.groups?.[row.groupIndex]?.label
    return label ? { key: `g-${row.groupIndex}`, label, height: props.groupHeaderHeight } : undefined
})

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
                :options="virtualOptions as unknown[]"
                :overscan="overscan"
                :estimate-size="estimateSizeProp"
                :horizontal="horizontal"
            >
                <template #default="{option, virtualItem, virtualizer}">
                    <template v-if="isGrouped">
                        <slot
                            v-if="asHeader(option)"
                            name="group-header"
                            :group="asHeader(option)!.group"
                            :group-index="asHeader(option)!.groupIndex"
                            :virtual-item="virtualItem as VirtualListItem"
                        >
                            <div
                                class="caomei-virtual-list__group-header"
                                :style="{height: `${groupHeaderHeight}px`}"
                            >
                                {{ asHeader(option)!.group.label }}
                            </div>
                        </slot>
                        <slot
                            v-else
                            :item="(asItem(option) as Extract<GroupedRow<T>, {kind: 'item'}>).item"
                            :index="(asItem(option) as Extract<GroupedRow<T>, {kind: 'item'}>).index"
                            :virtual-item="virtualItem as VirtualListItem"
                            :measure-element="measureElementOf(virtualizer as VirtualListVirtualizer)"
                        />
                    </template>
                    <slot
                        v-else
                        :item="option as T"
                        :index="virtualItem.index"
                        :virtual-item="virtualItem as VirtualListItem"
                        :measure-element="measureElementOf(virtualizer as VirtualListVirtualizer)"
                    />
                </template>
            </ScrollAreaVirtualizer>
        </ScrollAreaViewport>
        <div
            v-if="stickyHeader"
            :key="stickyHeader.key"
            class="caomei-virtual-list__sticky-header"
            :style="{height: `${stickyHeader.height}px`}"
            aria-hidden="true"
        >
            {{ stickyHeader.label }}
        </div>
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

/* 分组头：默认行高由 `groupHeaderHeight` 内联写入；自定义插槽需自行对齐同一高度 */
.caomei-virtual-list__group-header {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    padding: 0 var(--caomei-space-3);
    border-bottom: 1px solid var(--caomei-virtual-list-border, var(--caomei-color-border));
    background: var(--caomei-virtual-list-group-bg, var(--caomei-color-bg-elevated));
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
    font-weight: 600;
}

/* 粘性浮层：视觉复制当前分组头，不进入可访问树，不拦截指针 */
.caomei-virtual-list__sticky-header {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    z-index: var(--caomei-z-raise);
    box-sizing: border-box;
    display: flex;
    align-items: center;
    padding: 0 var(--caomei-space-3);
    border-bottom: 1px solid var(--caomei-virtual-list-border, var(--caomei-color-border));
    background: var(--caomei-virtual-list-group-bg, var(--caomei-color-bg-elevated));
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
    font-weight: 600;
    pointer-events: none;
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
