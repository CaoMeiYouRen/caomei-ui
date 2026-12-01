<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { useSwipeGesture } from '../../_shared/use-swipe-gesture'
import { CaomeiProgressSpinner } from '../progress-spinner'
import type { PullRefreshEmits, PullRefreshProps, PullRefreshState } from './types'

defineOptions({ name: 'CaomeiPullRefresh' })

const props = withDefaults(defineProps<Omit<PullRefreshProps, 'refreshing'>>(), {
    refreshing: false,
    threshold: 60,
    max: 120,
    indicatorHeight: 48,
    disabled: false,
    pullingText: undefined,
    releaseText: undefined,
    refreshingText: undefined,
})

const emit = defineEmits<PullRefreshEmits>()
const locale = useLocale()

const refreshing = defineModel<boolean>('refreshing', { default: false })
const rootRef = ref<HTMLElement | null>(null)
const pullDistance = ref(0)

/** 判定是否允许开始下拉：禁用、刷新中或滚动容器已离开顶部时都不接管 */
function canStart(): boolean {
    if (props.disabled || refreshing.value) {
        return false
    }
    return (rootRef.value?.scrollTop ?? 0) <= 0
}

function startRefresh(): void {
    refreshing.value = true
    // 提交后立即归零：父级把 refreshing 置回 false 时才能回到 idle，而不是停在 release
    pullDistance.value = 0
    emit('refresh')
}

function resetPull(): void {
    pullDistance.value = 0
}

const gesture = useSwipeGesture({
    axis: 'vertical',
    threshold: props.threshold,
    disabled: () => !canStart(),
    onMove: (state) => {
        pullDistance.value = state.direction === 'down'
            ? Math.min(state.distance, props.max)
            : 0
    },
    onEnd: (result) => {
        if (
            result.direction === 'down'
            && result.committed
            && pullDistance.value >= props.threshold
            && !refreshing.value
        ) {
            startRefresh()
            return
        }
        resetPull()
    },
})

const state = computed<PullRefreshState>(() => {
    if (refreshing.value) {
        return 'refreshing'
    }
    if (pullDistance.value >= props.threshold) {
        return 'release'
    }
    if (pullDistance.value > 0) {
        return 'pulling'
    }
    return 'idle'
})

const indicatorHeight = computed(() => (refreshing.value ? props.indicatorHeight : pullDistance.value))

const label = computed(() => {
    if (state.value === 'refreshing') {
        return props.refreshingText ?? locale.value.pullRefresh.refreshing
    }
    if (state.value === 'release') {
        return props.releaseText ?? locale.value.pullRefresh.release
    }
    return props.pullingText ?? locale.value.pullRefresh.pulling
})

const rootClass = computed(() => ({
    'caomei-pull-refresh--disabled': props.disabled,
}))

const indicatorStyle = computed(() => ({
    height: `${indicatorHeight.value}px`,
}))

/*
 * 触屏走原生 touch 事件：`touch-action: pan-y` 让普通滚动归浏览器；只有「顶部 + 向下」
 * 时 preventDefault 接管，避免 Pointer Events 在浏览器开始滚动后被 pointercancel 吞掉。
 */
let touchStartY: number | null = null
let touchTracking = false

function onTouchStart(event: TouchEvent): void {
    if (!canStart() || event.touches.length !== 1) {
        return
    }
    touchStartY = event.touches[0].clientY
    touchTracking = true
}

function onTouchMove(event: TouchEvent): void {
    if (!touchTracking || touchStartY === null) {
        return
    }
    const currentY = event.touches[0].clientY
    const deltaY = currentY - touchStartY
    if (deltaY <= 0) {
        // 上滑交还原生滚动
        touchTracking = false
        resetPull()
        return
    }
    if (!canStart()) {
        return
    }
    if (event.cancelable) {
        event.preventDefault()
    }
    pullDistance.value = Math.min(deltaY, props.max)
}

function onTouchEnd(): void {
    if (!touchTracking) {
        touchStartY = null
        return
    }
    const shouldRefresh = pullDistance.value >= props.threshold && !refreshing.value
    touchTracking = false
    touchStartY = null
    if (shouldRefresh) {
        startRefresh()
        return
    }
    resetPull()
}

function onTouchCancel(): void {
    touchTracking = false
    touchStartY = null
    resetPull()
}

/** 根级 pointerdown：仅鼠标走 Pointer 手势；触屏由 touch 事件承接 */
function onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || !canStart()) {
        return
    }
    gesture.handlers.onPointerdown(event)
}

onMounted(() => {
    rootRef.value?.addEventListener('touchmove', onTouchMove, { passive: false })
})

onBeforeUnmount(() => {
    rootRef.value?.removeEventListener('touchmove', onTouchMove)
})
</script>

<template>
    <div
        ref="rootRef"
        class="caomei-pull-refresh"
        :class="rootClass"
        :data-state="state"
        :data-disabled="disabled || undefined"
        :style="{touchAction: 'pan-y'}"
        @pointerdown="onPointerDown"
        @touchstart="onTouchStart"
        @touchend="onTouchEnd"
        @touchcancel="onTouchCancel"
    >
        <div
            class="caomei-pull-refresh__indicator"
            :style="indicatorStyle"
            role="status"
            aria-live="polite"
            :aria-label="label"
        >
            <CaomeiProgressSpinner
                v-if="state === 'refreshing'"
                class="caomei-pull-refresh__spinner"
                size="sm"
            />
            <span class="caomei-pull-refresh__text">{{ label }}</span>
        </div>
        <div class="caomei-pull-refresh__content">
            <slot />
        </div>
    </div>
</template>

<style scoped>
/*
  `--caomei-pull-refresh-*` 只作为覆盖钩子（消费处带默认回退值）。
  根是滚动容器：默认高度由使用方决定；`overscroll-behavior-y: contain` 阻止刷新手势触发页面级下拉。
*/
.caomei-pull-refresh {
    box-sizing: border-box;
    position: relative;
    width: 100%;
    max-height: var(--caomei-pull-refresh-max-height, none);
    overflow-y: auto;
    overscroll-behavior-y: contain;
    -webkit-overflow-scrolling: touch;
}

.caomei-pull-refresh--disabled {
    cursor: not-allowed;
}

.caomei-pull-refresh__indicator {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--caomei-space-2);
    overflow: hidden;
    color: var(--caomei-color-text-muted);
    font-size: var(--caomei-font-size-sm);
    transition: height var(--caomei-motion-duration-base) var(--caomei-motion-ease-out);
}

.caomei-pull-refresh[data-state='pulling'] .caomei-pull-refresh__indicator,
.caomei-pull-refresh[data-state='release'] .caomei-pull-refresh__indicator {
    transition: none;
}

@media (prefers-reduced-motion: reduce) {
    .caomei-pull-refresh__indicator {
        transition: none;
    }
}
</style>
