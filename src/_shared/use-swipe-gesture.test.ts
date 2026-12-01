import { mount } from '@vue/test-utils'
import { createSSRApp, defineComponent, h, nextTick, type Ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useSwipeGesture, type SwipeGestureEnd, type SwipeGestureOptions, type SwipeGestureState } from './use-swipe-gesture'

/** 构造 PointerEvent：happy-dom 不保证提供 PointerEvent 构造器，用 MouseEvent 补齐指针字段 */
function pointer(
    type: string,
    { x = 0, y = 0, id = 1, button = 0, pointerType = 'touch' }: { x?: number, y?: number, id?: number, button?: number, pointerType?: string } = {},
): MouseEvent {
    const event = new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        button,
    })
    Object.defineProperty(event, 'pointerId', { value: id })
    Object.defineProperty(event, 'pointerType', { value: pointerType })
    return event
}

interface Harness {
    wrapper: ReturnType<typeof mount>
    surface: HTMLElement
    ends: SwipeGestureEnd[]
    rebounding: Ref<boolean>
}

function mountHarness(options: SwipeGestureOptions = {}): Harness {
    const ends: SwipeGestureEnd[] = []
    let rebounding: Ref<boolean> | undefined
    const Comp = defineComponent({
        setup() {
            const gesture = useSwipeGesture({
                threshold: 40,
                lockThreshold: 8,
                ...options,
                onEnd: (result, event) => {
                    ends.push(result)
                    options.onEnd?.(result, event)
                },
            })
            rebounding = gesture.rebounding
            return () => h('div', {
                class: 'surface',
                style: { touchAction: gesture.touchAction.value },
                onPointerdown: gesture.handlers.onPointerdown,
            })
        },
    })
    const wrapper = mount(Comp, { attachTo: document.body })
    return {
        wrapper,
        surface: wrapper.get('.surface').element as HTMLElement,
        ends,
        rebounding: rebounding as Ref<boolean>,
    }
}

function moveTo(x: number, y: number, id = 1): void {
    document.dispatchEvent(pointer('pointermove', { x, y, id }))
}

function upAt(x: number, y: number, id = 1): void {
    document.dispatchEvent(pointer('pointerup', { x, y, id }))
}

afterEach(() => {
    document.body.innerHTML = ''
})

describe('useSwipeGesture', () => {
    it('水平滑动超过阈值后提交，方向与进度实时更新', () => {
        const moves: Readonly<SwipeGestureState>[] = []
        const harness = mountHarness({ axis: 'horizontal', onMove: (state) => moves.push(state) })

        harness.surface.dispatchEvent(pointer('pointerdown', { x: 10, y: 10 }))
        moveTo(30, 14)
        moveTo(70, 12)
        upAt(70, 12)

        expect(moves).toHaveLength(2)
        const lastState = moves.at(-1)
        if (!lastState) {
            throw new Error('未收到 onMove 回调')
        }
        expect(lastState.axis).toBe('horizontal')
        expect(lastState.direction).toBe('right')
        expect(lastState.distance).toBe(60)
        expect(lastState.progress).toBe(1)
        expect(lastState.passedThreshold).toBe(true)
        expect(harness.ends).toEqual([
            {
                committed: true,
                reason: 'threshold',
                axis: 'horizontal',
                direction: 'right',
                distance: 60,
                deltaX: 60,
                deltaY: 2,
            },
        ])
        expect(harness.wrapper.get('.surface').attributes('style')).toContain('pan-y')
    })

    it('阈值边界：恰好达到阈值提交，差 1px 不提交并回弹', async () => {
        const committed = mountHarness()
        committed.surface.dispatchEvent(pointer('pointerdown'))
        moveTo(40, 0)
        upAt(40, 0)
        expect(committed.ends[0].committed).toBe(true)

        const below = mountHarness({ reboundMs: 0 })
        below.surface.dispatchEvent(pointer('pointerdown'))
        moveTo(39, 0)
        upAt(39, 0)
        expect(below.ends[0]).toMatchObject({ committed: false, reason: 'below-threshold', distance: 39 })
        expect(below.wrapper.get('.surface').attributes('style')).toContain('pan-y')
        await nextTick()
    })

    it('识别左 / 右 / 上 / 下四个方向', () => {
        const cases: [{ x: number, y: number }, SwipeGestureEnd['direction']][] = [
            [{ x: 60, y: 0 }, 'right'],
            [{ x: -60, y: 0 }, 'left'],
            [{ x: 0, y: 60 }, 'down'],
            [{ x: 0, y: -60 }, 'up'],
        ]
        for (const [delta, direction] of cases) {
            const harness = mountHarness({ axis: 'both' })
            harness.surface.dispatchEvent(pointer('pointerdown'))
            moveTo(delta.x, delta.y)
            upAt(delta.x, delta.y)
            expect(harness.ends[0], `${direction} 方向`).toMatchObject({ committed: true, direction })
        }
    })

    it('方向锁定：垂直位移占优时横向手势立即放弃，让页面滚动接管', () => {
        const onEnd = vi.fn()
        const harness = mountHarness({ axis: 'horizontal', onEnd })

        harness.surface.dispatchEvent(pointer('pointerdown'))
        moveTo(4, 30)

        expect(onEnd).toHaveBeenCalledTimes(1)
        expect(harness.ends[0]).toMatchObject({ committed: false, reason: 'axis', axis: null })
        // 已结束的手势不再响应后续移动 / 抬起
        upAt(4, 30)
        expect(harness.ends).toHaveLength(1)
    })

    it('pointercancel 取消并回弹，不提交', async () => {
        const harness = mountHarness({ reboundMs: 0 })
        harness.surface.dispatchEvent(pointer('pointerdown'))
        moveTo(50, 0)
        document.dispatchEvent(pointer('pointercancel'))

        expect(harness.ends[0]).toMatchObject({ committed: false, reason: 'pointercancel', distance: 50 })
        await nextTick()
    })

    it('禁用态忽略非主指针，不合成 disabled 结束', () => {
        const harness = mountHarness({ disabled: () => true })
        harness.surface.dispatchEvent(pointer('pointerdown', { button: 2, pointerType: 'mouse' }))
        expect(harness.ends).toHaveLength(0)
    })

    it('确认拖拽后才申请指针捕获，窗口失焦可恢复', () => {
        const harness = mountHarness()
        const capture = vi.fn()
        harness.surface.setPointerCapture = capture

        harness.surface.dispatchEvent(pointer('pointerdown'))
        expect(capture).not.toHaveBeenCalled()
        moveTo(12, 0)
        expect(capture).toHaveBeenCalledWith(1)
        expect(harness.ends).toHaveLength(0)

        window.dispatchEvent(new Event('blur'))
        expect(harness.ends[0]).toMatchObject({ committed: false, reason: 'cancel' })

        // 失焦取消后可以重新开始新手势
        harness.surface.dispatchEvent(pointer('pointerdown'))
        moveTo(60, 0)
        upAt(60, 0)
        expect(harness.ends.at(-1)).toMatchObject({ committed: true })
    })

    it('未提交后 rebounding 置位并在 reboundMs 后回落', async () => {
        vi.useFakeTimers()
        try {
            const harness = mountHarness({ reboundMs: 10 })
            harness.surface.dispatchEvent(pointer('pointerdown'))
            moveTo(20, 0)
            upAt(20, 0)

            expect(harness.rebounding.value).toBe(true)
            vi.advanceTimersByTime(10)
            await nextTick()
            expect(harness.rebounding.value).toBe(false)
        } finally {
            vi.useRealTimers()
        }
    })

    it('禁用态忽略按下并以 disabled 结束一次', () => {
        const onStart = vi.fn()
        const harness = mountHarness({ disabled: () => true, onStart })

        harness.surface.dispatchEvent(pointer('pointerdown'))
        moveTo(60, 0)
        upAt(60, 0)

        expect(onStart).not.toHaveBeenCalled()
        expect(harness.ends).toEqual([
            {
                committed: false,
                reason: 'disabled',
                axis: null,
                direction: null,
                distance: 0,
                deltaX: 0,
                deltaY: 0,
            },
        ])
    })

    it('忽略非主键与其它 pointerId 的事件', () => {
        const harness = mountHarness()
        harness.surface.dispatchEvent(pointer('pointerdown', { button: 2, pointerType: 'mouse' }))
        moveTo(60, 0)
        upAt(60, 0)
        expect(harness.ends).toHaveLength(0)

        harness.surface.dispatchEvent(pointer('pointerdown'))
        moveTo(60, 0, 2)
        upAt(60, 0, 2)
        expect(harness.ends).toHaveLength(0)
    })

    it.each([
        ['horizontal', 'pan-y'],
        ['vertical', 'pan-x'],
        ['both', 'none'],
    ] as const)('axis=%s 时 touch-action 为 %s', (axis, expected) => {
        const harness = mountHarness({ axis })
        expect(harness.wrapper.get('.surface').attributes('style')).toContain(expected)
    })

    it('SSR 下 setup 不访问 window', async () => {
        const Comp = defineComponent({
            setup() {
                const gesture = useSwipeGesture()
                return () => h('div', { class: 'ssr' }, gesture.touchAction.value)
            },
        })
        const html = await renderToString(createSSRApp(Comp))
        expect(html).toContain('pan-y')
    })
})
