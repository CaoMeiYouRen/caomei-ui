<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useSlots, watch } from 'vue'
import { useLocale } from '../../composables/use-locale'
import { useSwipeGesture } from '../../_shared/use-swipe-gesture'
import type { SwipeActionActionPayload, SwipeActionEmits, SwipeActionProps, SwipeActionSide } from './types'

defineOptions({ name: 'CaomeiSwipeAction' })

const props = withDefaults(defineProps<Omit<SwipeActionProps, 'open'>>(), {
    openSide: undefined,
    threshold: 48,
    actionWidth: undefined,
    disabled: false,
    autoClose: true,
    startLabel: undefined,
    endLabel: undefined,
})

const emit = defineEmits<SwipeActionEmits>()
const slots = useSlots()
const locale = useLocale()

/*
 * `open` 走本地模型：非受控时自身维护，受控时由父级回写。
 * 展开侧单独维护——`open` 只是布尔，两侧都声明插槽时必须记住手势落在哪一侧。
 */
const open = defineModel<boolean>('open', { default: false })
const activeSide = ref<SwipeActionSide | null>(null)
const offset = ref(0)

const startRef = ref<HTMLElement | null>(null)
const endRef = ref<HTMLElement | null>(null)
const startWidth = ref(0)
const endWidth = ref(0)

const hasStart = computed(() => Boolean(slots.start))
const hasEnd = computed(() => Boolean(slots.end))

/** 外部 `open` 置真且未指定侧时的默认侧：仅行首动作时展开行首，否则展开行尾 */
const defaultSide = computed<SwipeActionSide>(() => (hasStart.value && !hasEnd.value ? 'start' : 'end'))

const resolvedStartLabel = computed(() => props.startLabel ?? locale.value.swipeAction.startLabel)
const resolvedEndLabel = computed(() => props.endLabel ?? locale.value.swipeAction.endLabel)

/** 动作区宽度：显式 prop 优先；否则测量实际宽度，测量不到时回退到阈值 */
function measureWidth(element: HTMLElement | null): number {
    if (props.actionWidth !== undefined) {
        return props.actionWidth
    }
    const width = element?.offsetWidth ?? 0
    return width > 0 ? width : props.threshold
}

function measure(): void {
    startWidth.value = measureWidth(startRef.value)
    endWidth.value = measureWidth(endRef.value)
}

function offsetFor(side: SwipeActionSide | null): number {
    if (side === 'start') {
        return hasStart.value ? startWidth.value : 0
    }
    if (side === 'end') {
        return hasEnd.value ? -endWidth.value : 0
    }
    return 0
}

/** 提交展开态：同步本地模型与展开侧，仅在变化时抛事件 */
function commit(next: SwipeActionSide | null): void {
    measure()
    const wasOpen = open.value
    const previousSide = activeSide.value
    activeSide.value = next
    offset.value = offsetFor(next)
    if (wasOpen !== (next !== null)) {
        open.value = next !== null
    }
    if (previousSide !== next) {
        emit('update:openSide', next)
    }
    revertVisualIfClosed()
}

/** 受控拒绝写回时保持视觉与模型一致：open 仍为 false 则回退本地位移 */
function revertVisualIfClosed(): void {
    void nextTick(() => {
        if (!open.value && activeSide.value !== null) {
            activeSide.value = null
            offset.value = 0
        }
    })
}

// 外部控制开合：打开时回到指定侧（或保留手势已确定的侧），关闭时归零
watch(
    () => [open.value, props.openSide, defaultSide.value] as const,
    ([isOpen]) => {
        if (!isOpen) {
            const hadSide = activeSide.value !== null
            activeSide.value = null
            offset.value = 0
            if (hadSide) {
                emit('update:openSide', null)
            }
            return
        }
        // 手势 / 键盘已确定的侧优先；外部打开时才回落到 openSide / 默认侧
        const side = activeSide.value ?? props.openSide ?? defaultSide.value
        activeSide.value = side
        measure()
        offset.value = offsetFor(side)
    },
    { immediate: true, flush: 'post' },
)

const baseOffset = ref(0)
/** 拖动后浏览器会补发一次 click：只在手势确实发生位移时记录，普通点击不进入抑制窗口 */
const CLICK_SUPPRESS_MS = 350
let lastDragEndAt = Number.NEGATIVE_INFINITY

const gesture = useSwipeGesture({
    axis: 'horizontal',
    threshold: props.threshold,
    disabled: () => props.disabled,
    onStart: () => {
        measure()
        baseOffset.value = offset.value
    },
    onMove: (state) => {
        const max = hasStart.value ? startWidth.value : 0
        const min = hasEnd.value ? -endWidth.value : 0
        offset.value = Math.min(max, Math.max(min, baseOffset.value + state.deltaX))
    },
    onEnd: (result) => {
        // 普通点击也会走到这里（轴向未锁定、位移为 0），此时不能刷新抑制窗口，否则点击收起会永久失效
        if (result.axis !== null || result.distance > 0) {
            lastDragEndAt = performance.now()
        }
        const target = baseOffset.value + result.deltaX
        const startTrigger = Math.min(props.threshold, hasStart.value ? startWidth.value : 0)
        const endTrigger = -Math.min(props.threshold, hasEnd.value ? endWidth.value : 0)

        // 取消类事件（轴向不符 / 指针取消）回到手势开始前的展开态，不改变开合
        if (result.reason === 'axis' || result.reason === 'pointercancel' || result.reason === 'cancel') {
            commit(activeSide.value)
            return
        }

        if (result.reason === 'disabled') {
            commit(activeSide.value)
            return
        }

        if (hasStart.value && target >= startTrigger) {
            commit('start')
        } else if (hasEnd.value && target <= endTrigger) {
            commit('end')
        } else {
            commit(null)
        }
    },
})

/** 根级 pointerdown：动作区内的点击不启动手势，避免与按钮激活竞争 */
function onPointerDown(event: PointerEvent): void {
    const target = event.target
    if (target instanceof Element && target.closest('.caomei-swipe-action__actions')) {
        return
    }
    gesture.handlers.onPointerdown(event)
}

/** 键盘 / 指针聚焦动作区时自动展开，保证纯键盘用户能看到按钮 */
function onActionsFocus(side: SwipeActionSide): void {
    if (props.disabled) {
        return
    }
    measure()
    if (activeSide.value !== side) {
        activeSide.value = side
        offset.value = offsetFor(side)
        open.value = true
        emit('update:openSide', side)
        revertVisualIfClosed()
    }
}

function onActionsClick(side: SwipeActionSide, event: MouseEvent): void {
    if (props.disabled) {
        return
    }
    const payload: SwipeActionActionPayload = { side, originalEvent: event }
    emit('action', payload)
    if (props.autoClose) {
        commit(null)
    }
}

/**
 * 面板展开时点击内容关闭（与移动端「点空白收起」一致）。
 * 监听在根上：指针捕获可能把派生 click 重定向到根元素，挂在内容上的 click 不保证触发。
 */
function onRootClick(event: MouseEvent): void {
    if (!open.value) {
        return
    }
    // 鼠标拖动结束后浏览器会补发 click：窗口内忽略，避免桌面端「滑开即弹回」
    if (performance.now() - lastDragEndAt < CLICK_SUPPRESS_MS) {
        return
    }
    const target = event.target
    if (target instanceof Element && target.closest('.caomei-swipe-action__actions')) {
        return
    }
    commit(null)
}

function onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && open.value) {
        event.stopPropagation()
        commit(null)
    }
}

/*
 * 过渡写在样式表而不是内联样式：内联 `transition` 的优先级高于 `prefers-reduced-motion`
 * 媒体查询，开启「减弱动态效果」时会被内联声明覆盖。拖动中由修饰类关闭过渡。
 */
const contentStyle = computed(() => ({
    transform: `translate3d(${offset.value}px, 0, 0)`,
}))

const rootClass = computed(() => ({
    'caomei-swipe-action--open': open.value,
    'caomei-swipe-action--disabled': props.disabled,
}))

onMounted(() => {
    void nextTick(() => {
        measure()
        if (open.value) {
            offset.value = offsetFor(activeSide.value)
        }
    })
})
</script>

<template>
    <div
        class="caomei-swipe-action"
        :class="rootClass"
        :data-open-side="open ? activeSide ?? undefined : undefined"
        :data-disabled="disabled || undefined"
        :style="{touchAction: gesture.touchAction.value}"
        @pointerdown="onPointerDown"
        @click="onRootClick"
        @keydown="onKeydown"
    >
        <div
            v-if="hasStart"
            ref="startRef"
            class="caomei-swipe-action__actions caomei-swipe-action__actions--start"
            role="group"
            :aria-label="resolvedStartLabel"
            :inert="disabled || undefined"
            @focusin="onActionsFocus('start')"
            @click="onActionsClick('start', $event)"
        >
            <slot name="start" />
        </div>
        <div
            class="caomei-swipe-action__content"
            :class="{'caomei-swipe-action__content--dragging': gesture.state.dragging}"
            :style="contentStyle"
        >
            <slot />
        </div>
        <div
            v-if="hasEnd"
            ref="endRef"
            class="caomei-swipe-action__actions caomei-swipe-action__actions--end"
            role="group"
            :aria-label="resolvedEndLabel"
            :inert="disabled || undefined"
            @focusin="onActionsFocus('end')"
            @click="onActionsClick('end', $event)"
        >
            <slot name="end" />
        </div>
    </div>
</template>

<style scoped>
/*
  `--caomei-swipe-action-*` 只作为覆盖钩子（消费处带默认回退值），基类不预声明默认值。
  根承接横向手势，纵向滚动交还浏览器（`touch-action: pan-y` 由手势层提供）。
*/
.caomei-swipe-action {
    box-sizing: border-box;
    position: relative;
    overflow: hidden;
    width: 100%;
    min-width: 0;
    user-select: none;
}

.caomei-swipe-action--disabled {
    cursor: not-allowed;
    opacity: var(--caomei-disabled-opacity);
}

.caomei-swipe-action__actions {
    position: absolute;
    inset-block: 0;
    display: flex;
    align-items: stretch;
}

.caomei-swipe-action__actions--start {
    inset-inline-start: 0;
}

.caomei-swipe-action__actions--end {
    inset-inline-end: 0;
}

.caomei-swipe-action__content {
    position: relative;
    z-index: var(--caomei-z-raise);
    background: var(--caomei-swipe-action-content-bg, var(--caomei-color-bg));
    transition: transform var(--caomei-motion-duration-fast) var(--caomei-motion-ease-out);
}

.caomei-swipe-action__content--dragging {
    transition: none;
}

@media (prefers-reduced-motion: reduce) {
    .caomei-swipe-action__content {
        transition: none;
    }
}
</style>
