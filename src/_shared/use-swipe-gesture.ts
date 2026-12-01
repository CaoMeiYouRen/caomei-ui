import { computed, onBeforeUnmount, reactive, ref, type ComputedRef, type Ref } from 'vue'

/**
 * 手势滑动基础层：Pointer Events 的方向锁定、阈值、回弹与取消语义。
 *
 * 定位：只处理「单指从按下到抬起」的几何判定，不绑定任何具体交互（开合、刷新、排序）。
 * 组件按 `onEnd` 的 `committed` / `direction` 决定后续行为。
 *
 * 关键约定：
 * - **方向锁定**：位移首次超过 `lockThreshold` 时按主轴锁定；与允许的轴向不符即
 *   以 `reason: 'axis'` 结束，让页面滚动 / 其它手势接管。
 * - **阈值**：只在抬起时按 `distance >= threshold` 判定提交；拖动过程中 `progress`
 *   与 `passedThreshold` 供视觉反馈使用。
 * - **取消**：`pointercancel` 与 `cancel()` 都走非提交结束并回弹；不吞异常。
 * - **SSR**：`setup` 阶段不访问 `window` / `document`；监听器只在 `pointerdown` 后挂载。
 *
 * @example
 * const { handlers, state, touchAction, reset } = useSwipeGesture({ threshold: 64 })
 * <div v-on="handlers" :style="{ touchAction }" />
 */
export type SwipeAxisOption = 'horizontal' | 'vertical' | 'both'
export type SwipeDirection = 'left' | 'right' | 'up' | 'down'
export type SwipeAxis = 'horizontal' | 'vertical'

/** 结束原因：`threshold` 为提交，其余均不提交 */
export type SwipeEndReason = 'threshold' | 'below-threshold' | 'axis' | 'pointercancel' | 'cancel' | 'disabled'

export interface SwipeGestureState {
    /** 是否处于按下拖动中 */
    dragging: boolean
    /** 已锁定的主轴；未超过锁定距离时为 `null` */
    axis: SwipeAxis | null
    /** 已锁定的物理方向 */
    direction: SwipeDirection | null
    deltaX: number
    deltaY: number
    /** 主轴上的绝对位移 */
    distance: number
    /** `distance / threshold`，夹取到 0 ~ 1 */
    progress: number
    /** 是否已达到提交阈值（拖动中实时更新） */
    passedThreshold: boolean
}

export interface SwipeGestureEnd {
    committed: boolean
    reason: SwipeEndReason
    axis: SwipeAxis | null
    direction: SwipeDirection | null
    distance: number
    deltaX: number
    deltaY: number
}

export interface SwipeGestureOptions {
    /** 允许锁定的轴向，默认 `horizontal` */
    axis?: SwipeAxisOption
    /** 抬起时判定提交的距离（px），默认 48 */
    threshold?: number
    /** 锁定主轴所需的最小位移（px），默认 8 */
    lockThreshold?: number
    /** 禁用态：返回 `true` 时忽略新的 `pointerdown` */
    disabled?: () => boolean
    /** 回弹标记持续时间（ms），默认 200 */
    reboundMs?: number
    /** 按下（通过禁用判定后） */
    onStart?: (event: PointerEvent) => void
    /** 拖动中（仅在主轴锁定后调用） */
    onMove?: (state: Readonly<SwipeGestureState>, event: PointerEvent) => void
    /** 结束（提交、未达阈值、轴向不符、取消均会调用一次） */
    onEnd?: (result: SwipeGestureEnd, event: PointerEvent | null) => void
}

export interface SwipeGestureHandlers {
    onPointerdown: (event: PointerEvent) => void
    onPointermove: (event: PointerEvent) => void
    onPointerup: (event: PointerEvent) => void
    onPointercancel: (event: PointerEvent) => void
}

export interface UseSwipeGestureReturn {
    state: SwipeGestureState
    /** 结束且未提交后的回弹标记；组件可据此启用过渡 */
    rebounding: Ref<boolean>
    /** 绑定到容器的 `touch-action`：仅允许未锁定的方向滚动 */
    touchAction: ComputedRef<string>
    handlers: SwipeGestureHandlers
    /** 手动回弹（例如提交后播放完位移动画） */
    reset: () => void
    /** 主动取消当前手势（与 `pointercancel` 同语义） */
    cancel: () => void
}

const AXIS_TOUCH_ACTION: Record<SwipeAxisOption, string> = {
    horizontal: 'pan-y',
    vertical: 'pan-x',
    both: 'none',
}

function isPrimaryPointer(event: PointerEvent): boolean {
    return event.pointerType !== 'mouse' || event.button === 0
}

/**
 * 创建滑动手势状态机。
 *
 * @param options 阈值、轴向与回调
 * @returns 状态、处理器与 `touch-action`
 */
export function useSwipeGesture(options: SwipeGestureOptions = {}): UseSwipeGestureReturn {
    const axisOption = options.axis ?? 'horizontal'
    const threshold = options.threshold ?? 48
    const lockThreshold = options.lockThreshold ?? 8
    const reboundMs = options.reboundMs ?? 200

    const state = reactive<SwipeGestureState>({
        dragging: false,
        axis: null,
        direction: null,
        deltaX: 0,
        deltaY: 0,
        distance: 0,
        progress: 0,
        passedThreshold: false,
    })
    const rebounding = ref(false)

    let doc: Document | null = null
    let pointerId: number | null = null
    let startTarget: Element | null = null
    let startX = 0
    let startY = 0
    let reboundTimer: ReturnType<typeof setTimeout> | undefined
    let captureTarget: Element | null = null

    function clearReboundTimer(): void {
        if (reboundTimer !== undefined) {
            clearTimeout(reboundTimer)
            reboundTimer = undefined
        }
    }

    function detachDocumentListeners(): void {
        if (!doc) {
            return
        }
        doc.removeEventListener('pointermove', handlePointerMove)
        doc.removeEventListener('pointerup', handlePointerUp)
        doc.removeEventListener('pointercancel', handlePointerCancel)
        doc = null
    }

    /** 窗口失焦兜底：鼠标在窗口外释放时浏览器不派发 pointerup，避免状态机永久卡住 */
    function handleWindowBlur(): void {
        if (pointerId !== null) {
            cancel('cancel', null)
        }
    }

    function attachWindowGuard(): void {
        if (typeof window !== 'undefined') {
            window.addEventListener('blur', handleWindowBlur)
        }
    }

    function detachWindowGuard(): void {
        if (typeof window !== 'undefined') {
            window.removeEventListener('blur', handleWindowBlur)
        }
    }

    function clearState(): void {
        state.dragging = false
        state.axis = null
        state.direction = null
        state.deltaX = 0
        state.deltaY = 0
        state.distance = 0
        state.progress = 0
        state.passedThreshold = false
    }

    /** 回弹：清空位移并短暂置位 `rebounding`，供组件播放过渡 */
    function releaseCapture(): void {
        if (captureTarget && pointerId !== null) {
            try {
                captureTarget.releasePointerCapture(pointerId)
            } catch {
                // 已经释放 / 元素移除时忽略
            }
        }
        captureTarget = null
    }

    function reset(): void {
        releaseCapture()
        detachDocumentListeners()
        detachWindowGuard()
        pointerId = null
        clearState()
        rebounding.value = true
        clearReboundTimer()
        reboundTimer = setTimeout(() => {
            rebounding.value = false
            reboundTimer = undefined
        }, reboundMs)
    }

    function finish(result: SwipeGestureEnd, event: PointerEvent | null): void {
        releaseCapture()
        detachDocumentListeners()
        detachWindowGuard()
        pointerId = null
        state.dragging = false
        options.onEnd?.(result, event)
    }

    function cancel(reason: SwipeEndReason = 'cancel', event: PointerEvent | null = null): void {
        const result: SwipeGestureEnd = {
            committed: false,
            reason,
            axis: state.axis,
            direction: state.direction,
            distance: state.distance,
            deltaX: state.deltaX,
            deltaY: state.deltaY,
        }
        finish(result, event)
        reset()
    }

    function resolveAxis(deltaX: number, deltaY: number): SwipeAxis | null {
        const horizontal = Math.abs(deltaX) >= Math.abs(deltaY)
        if (axisOption === 'horizontal') {
            return horizontal ? 'horizontal' : null
        }
        if (axisOption === 'vertical') {
            return horizontal ? null : 'vertical'
        }
        return horizontal ? 'horizontal' : 'vertical'
    }

    function resolveDirection(axis: SwipeAxis, deltaX: number, deltaY: number): SwipeDirection {
        if (axis === 'horizontal') {
            return deltaX < 0 ? 'left' : 'right'
        }
        return deltaY < 0 ? 'up' : 'down'
    }

    function updateProgress(distance: number): void {
        state.distance = distance
        state.progress = threshold <= 0 ? 1 : Math.min(distance / threshold, 1)
        state.passedThreshold = distance >= threshold
    }

    function handlePointerDown(event: PointerEvent): void {
        if (pointerId !== null) {
            return
        }
        if (!isPrimaryPointer(event)) {
            return
        }
        if (options.disabled?.()) {
            options.onEnd?.({
                committed: false,
                reason: 'disabled',
                axis: null,
                direction: null,
                distance: 0,
                deltaX: 0,
                deltaY: 0,
            }, event)
            return
        }
        const target = event.currentTarget
        const owner = target instanceof Element ? target.ownerDocument : undefined
        if (!owner) {
            return
        }
        doc = owner
        pointerId = event.pointerId
        startX = event.clientX
        startY = event.clientY
        clearReboundTimer()
        rebounding.value = false
        clearState()
        state.dragging = true
        doc.addEventListener('pointermove', handlePointerMove, { passive: false })
        doc.addEventListener('pointerup', handlePointerUp)
        doc.addEventListener('pointercancel', handlePointerCancel)
        attachWindowGuard()
        startTarget = target instanceof Element ? target : null
        options.onStart?.(event)
    }

    function handlePointerMove(event: PointerEvent): void {
        if (pointerId === null || event.pointerId !== pointerId) {
            return
        }
        const deltaX = event.clientX - startX
        const deltaY = event.clientY - startY

        if (!state.axis) {
            if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < lockThreshold) {
                return
            }
            const axis = resolveAxis(deltaX, deltaY)
            if (!axis) {
                // 轴向不符：立即结束，让页面滚动或其它手势接管
                cancel('axis', event)
                return
            }
            state.axis = axis
            // 只在确认是拖拽后才捕获：pointerdown 即捕获会把普通点击的派生 click
            // 重定向到根元素，导致行内按钮 / 链接在鼠标下失效。
            if (startTarget) {
                try {
                    startTarget.setPointerCapture(event.pointerId)
                    captureTarget = startTarget
                } catch {
                    // 捕获不可用（元素已移除 / 非活动指针）时仍由 document 监听兜底
                }
            }
        }

        state.deltaX = deltaX
        state.deltaY = deltaY
        state.direction = resolveDirection(state.axis, deltaX, deltaY)
        updateProgress(Math.abs(state.axis === 'horizontal' ? deltaX : deltaY))

        // 锁定后阻止浏览器把横向手势解释为滚动 / 选择文本
        if (event.cancelable) {
            event.preventDefault()
        }
        options.onMove?.(state, event)
    }

    function handlePointerUp(event: PointerEvent): void {
        if (pointerId === null || event.pointerId !== pointerId) {
            return
        }
        const committed = state.axis !== null && state.distance >= threshold
        const result: SwipeGestureEnd = {
            committed,
            reason: committed ? 'threshold' : 'below-threshold',
            axis: state.axis,
            direction: state.direction,
            distance: state.distance,
            deltaX: state.deltaX,
            deltaY: state.deltaY,
        }
        finish(result, event)
        if (!committed) {
            reset()
        }
    }

    function handlePointerCancel(event: PointerEvent): void {
        if (pointerId === null || event.pointerId !== pointerId) {
            return
        }
        cancel('pointercancel', event)
    }

    const handlers: SwipeGestureHandlers = {
        onPointerdown: handlePointerDown,
        onPointermove: handlePointerMove,
        onPointerup: handlePointerUp,
        onPointercancel: handlePointerCancel,
    }

    const touchAction = computed(() => AXIS_TOUCH_ACTION[axisOption])

    onBeforeUnmount(() => {
        clearReboundTimer()
        releaseCapture()
        detachDocumentListeners()
        detachWindowGuard()
    })

    return {
        state,
        rebounding,
        touchAction,
        handlers,
        reset,
        cancel,
    }
}
