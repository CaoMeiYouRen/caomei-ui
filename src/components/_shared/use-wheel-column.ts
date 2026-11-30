import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch, type ComputedRef, type Ref } from 'vue'

/**
 * 滚轮选择列的共享交互（时间轮与通用选择器同口径）。
 *
 * 为什么抽在这里：`TimePicker` 的 wheel 模式与 `Picker` 的列是**同一套手势与键盘语义**
 * （吸附滚动、滚动停下取最近项、方向键 / PageUp / PageDown / Home / End），分别实现会让
 * 「动量收敛延迟」「程序化对齐的忽略窗口」这类时序细节分叉。这里把逻辑收成一份，两个组件
 * 只保留各自的模板与样式。
 *
 * 判定口径（与既有 `TimePicker` 行为保持一致，重构前后为零行为变更）：
 * - **吸附**：`scroll-snap-type: y mandatory` 由样式承担，逻辑只负责「停下后取最近项」；
 * - **动量收敛**：滚动事件不断重置 140ms 计时器，最后一次滚动后取 `scrollTop / 行高` 的四舍五入值；
 * - **程序化对齐**：写入 `scrollTop` 后置 200ms 忽略窗口，避免对齐产生的 scroll 事件被当成用户选择；
 * - **循环**：`loop` 作用于键盘、点击与滚轮步进（首尾相接）；**触摸拖动 / 自由滚动不产生无限滚动**——无限滚动需要在
 *   首尾复制多份选项，会让 `scrollTop` 与当前项语义脱耦，故不做（文档已写明）。
 */

/** 滚轮列选项的最小形态（时间轮与通用选择器共用） */
export interface WheelColumnOption {
    label: string
    value: string | number
}

/** 程序化滚动后忽略滚动事件的窗口（毫秒） */
export const WHEEL_SCROLL_IGNORE_MS = 200

/** 动量收敛的静默窗口（毫秒）：最后一次滚动后等待该时长再判定落点 */
export const WHEEL_SETTLE_MS = 140

/**
 * 滚轮增量阈值（px）：鼠标一格约 100px、触控板一次手势只有几 px，统一归一为「一次换一项」。
 * 不按原始 `deltaY` 滚动，否则一格滚轮会跳过中间项（3 项列表里只能选出首 / 末项）。
 */
export const WHEEL_STEP_PX = 40

/** 滚轮增量累积的重置窗口（毫秒）：超过该时长未继续滚动则重新计步 */
export const WHEEL_STEP_RESET_MS = 200

export interface UseWheelColumnOptions {
    /** 选项列表（响应式来源） */
    options: () => WheelColumnOption[]
    /** 当前值 */
    modelValue: () => string | number
    /** 是否禁用 */
    disabled?: () => boolean
    /** 是否只读 */
    readonly?: () => boolean
    /** 行高兜底（元素未布局时使用，默认 36px） */
    itemHeightFallback?: number
    /** 首尾相接（键盘、点击与滚轮步进） */
    loop?: () => boolean
    /** 值变化回调 */
    onChange: (value: string | number) => void
}

export interface UseWheelColumnReturn {
    columnEl: Ref<HTMLElement | undefined>
    selectedIndex: ComputedRef<number>
    interactive: ComputedRef<boolean>
    optionId: (index: number) => string
    scrollToIndex: (index: number) => void
    onScroll: () => void
    onWheel: (event: WheelEvent) => void
    selectIndex: (index: number) => void
    onOptionClick: (index: number) => void
    onKeydown: (event: KeyboardEvent) => void
}

/**
 * 首尾相接的索引计算：`loop` 开启时越界回绕，否则夹到边界。
 *
 * @param index 目标下标（可能越界）
 * @param last 末项下标
 * @param direction 越界方向（`back` 上越界 / `forward` 下越界）
 * @param wraps 是否回绕
 */
export function wrapIndex(index: number, last: number, direction: 'back' | 'forward', wraps: boolean): number {
    if (index >= 0 && index <= last) {
        return index
    }
    if (wraps) {
        return direction === 'back' ? last : 0
    }
    return direction === 'back' ? 0 : last
}

export function useWheelColumn(options: UseWheelColumnOptions): UseWheelColumnReturn {
    const id = useId()
    const columnEl = ref<HTMLElement>()
    const interactive = computed(() => !options.disabled?.() && !options.readonly?.())
    const itemHeightFallback = options.itemHeightFallback ?? 36

    /** 当前选中项下标；模型值不在候选中时回退首项，避免滚动位置与模型脱节 */
    const selectedIndex = computed(() => {
        const index = options.options().findIndex((option) => option.value === options.modelValue())
        return index < 0 ? 0 : index
    })

    function optionId(index: number): string {
        return `${id}-option-${index}`
    }

    function itemHeight(el: HTMLElement): number {
        const option = el.querySelector<HTMLElement>('[role="option"]')
        const height = option?.offsetHeight ?? 0
        return height > 0 ? height : itemHeightFallback
    }

    /** 时间源：用 `Date.now()` 而非 `performance.now()`——两者在生产等价（毫秒级窗口），
     *  但只有前者能被测试的假计时器推进，吸附 / 忽略窗口因此可在单测里稳定复现。 */
    const now = (): number => Date.now()

    /** 程序化对齐：把目标项滚到中央；置忽略窗口，避免滚动事件把对齐结果当成用户选择 */
    let ignoreScrollUntil = 0

    function scrollToIndex(index: number): void {
        const el = columnEl.value
        if (!el) {
            return
        }
        ignoreScrollUntil = now() + WHEEL_SCROLL_IGNORE_MS
        el.scrollTop = index * itemHeight(el)
    }

    let settleTimer: ReturnType<typeof setTimeout> | undefined

    function clearSettleTimer(): void {
        if (settleTimer !== undefined) {
            clearTimeout(settleTimer)
            settleTimer = undefined
        }
    }

    /** 滚动停下后取最近一项；触屏惯性滚动同样走这条路径 */
    function onScroll(): void {
        if (!interactive.value) {
            return
        }
        if (now() < ignoreScrollUntil) {
            return
        }
        clearSettleTimer()
        settleTimer = setTimeout(() => {
            const el = columnEl.value
            const list = options.options()
            if (!el || !list.length) {
                return
            }
            const index = Math.min(list.length - 1, Math.max(0, Math.round(el.scrollTop / itemHeight(el))))
            const option = list[index]
            if (option.value !== options.modelValue()) {
                options.onChange(option.value)
            }
        }, WHEEL_SETTLE_MS)
    }

    function selectIndex(index: number): void {
        if (!interactive.value) {
            return
        }
        const list = options.options()
        if (index < 0 || index >= list.length) {
            return
        }
        const option = list[index]
        if (option.value === options.modelValue()) {
            return
        }
        options.onChange(option.value)
        scrollToIndex(index)
    }

    let wheelAccumulator = 0
    let wheelResetTimer: ReturnType<typeof setTimeout> | undefined

    /**
     * 滚轮：按「一项一步」推进，而不是让浏览器按原始增量滚动。
     *
     * 桌面滚轮一格通常 ≈ 100px，而列表行高只有 36px 左右，交给原生滚动会一次跨过多个选项
     * （3 项列表里几乎只能落在首 / 末项）。这里累积增量到阈值后只移动一项，触控板的小增量
     * 同样归一；触摸拖动不产生 `wheel` 事件，仍走原生滚动 + 吸附。
     */
    function onWheel(event: WheelEvent): void {
        if (!interactive.value || event.ctrlKey) {
            return
        }
        // 横向手势留给页面滚动
        if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
            return
        }
        // 滚轮 / 触控板的增量单位不同：行模式与页模式先归一为像素，否则 Firefox 一行只前进几像素
        let unit = 1
        if (event.deltaMode === 1) {
            unit = 16
        } else if (event.deltaMode === 2) {
            unit = columnEl.value?.clientHeight ?? 100
        }
        const delta = event.deltaY * unit
        const wraps = options.loop?.() ?? false
        // 已到边界且继续朝外滚：放行给页面，避免内联滚轮形成滚动陷阱；
        // 开启 loop 时边界处仍需回绕，故只在非循环列上做边界放行
        const el = columnEl.value
        if (!wraps && el && el.scrollHeight > el.clientHeight) {
            const atStart = el.scrollTop <= 0
            const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 1
            if ((delta < 0 && atStart) || (delta > 0 && atEnd)) {
                return
            }
        }
        event.preventDefault()
        wheelAccumulator += delta
        if (wheelResetTimer !== undefined) {
            clearTimeout(wheelResetTimer)
        }
        wheelResetTimer = setTimeout(() => {
            wheelAccumulator = 0
            wheelResetTimer = undefined
        }, WHEEL_STEP_RESET_MS)
        if (Math.abs(wheelAccumulator) < WHEEL_STEP_PX) {
            return
        }
        const last = options.options().length - 1
        if (last < 0) {
            return
        }
        const direction = wheelAccumulator > 0 ? 'forward' : 'back'
        wheelAccumulator = 0
        selectIndex(wrapIndex(selectedIndex.value + (direction === 'forward' ? 1 : -1), last, direction, wraps))
    }

    function onOptionClick(index: number): void {
        columnEl.value?.focus()
        selectIndex(index)
    }

    function onKeydown(event: KeyboardEvent): void {
        const list = options.options()
        if (!interactive.value || !list.length) {
            return
        }
        const wraps = options.loop?.() ?? false
        const last = list.length - 1
        // 列表方向（APG listbox）：↓ 下一条、↑ 上一条，与滚轮滚动方向一致
        let next = selectedIndex.value
        if (event.key === 'ArrowUp') {
            next = wrapIndex(next - 1, last, 'back', wraps)
        } else if (event.key === 'ArrowDown') {
            next = wrapIndex(next + 1, last, 'forward', wraps)
        } else if (event.key === 'PageUp') {
            next = Math.max(0, next - 5)
        } else if (event.key === 'PageDown') {
            next = Math.min(last, next + 5)
        } else if (event.key === 'Home') {
            next = 0
        } else if (event.key === 'End') {
            next = last
        } else {
            return
        }
        event.preventDefault()
        selectIndex(next)
    }

    /*
     * 模型变化后按最终值重新对齐：写入方可能夹取（如时间轮 `minValue` / `maxValue`），
     * 若跳过对齐，列心会停在越界项而高亮停在夹取值，直到下次滚动才自纠。
     * 滚动落点写回同下标时 `scrollTop` 不变，不会与手势抢位。
     */
    watch(
        () => options.modelValue(),
        () => {
            void nextTick(() => {
                scrollToIndex(selectedIndex.value)
            })
        },
    )

    watch(
        () => options.options().length,
        () => {
            void nextTick(() => {
                scrollToIndex(selectedIndex.value)
            })
        },
    )

    onMounted(() => {
        void nextTick(() => {
            scrollToIndex(selectedIndex.value)
        })
    })

    onBeforeUnmount(() => {
        if (wheelResetTimer !== undefined) {
            clearTimeout(wheelResetTimer)
        }
        clearSettleTimer()
    })

    return {
        columnEl,
        selectedIndex,
        interactive,
        optionId,
        scrollToIndex,
        onScroll,
        onWheel,
        selectIndex,
        onOptionClick,
        onKeydown,
    }
}
