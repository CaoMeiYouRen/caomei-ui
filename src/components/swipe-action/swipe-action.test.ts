import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { CaomeiSwipeAction } from './index'

function pointer(type: string, x: number, y = 0, id = 1): MouseEvent {
    const event = new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        button: 0,
    })
    Object.defineProperty(event, 'pointerId', { value: id })
    Object.defineProperty(event, 'pointerType', { value: 'touch' })
    return event
}

function mountSwipe(props: Record<string, unknown> = {}) {
    return mount(CaomeiSwipeAction, {
        attachTo: document.body,
        props: { actionWidth: 80, threshold: 40, ...props },
        slots: {
            default: () => h('div', { class: 'row-body' }, '任务内容'),
            start: () => h('button', { class: 'start-action' }, '完成'),
            end: () => h('button', { class: 'end-action' }, '删除'),
        },
    })
}

function content(wrapper: ReturnType<typeof mountSwipe>): HTMLElement {
    return wrapper.get('.caomei-swipe-action__content').element as HTMLElement
}

function swipe(wrapper: ReturnType<typeof mountSwipe>, deltaX: number, deltaY = 0): void {
    const root = wrapper.get('.caomei-swipe-action').element
    root.dispatchEvent(pointer('pointerdown', 0, 0))
    document.dispatchEvent(pointer('pointermove', deltaX, deltaY))
    document.dispatchEvent(pointer('pointerup', deltaX, deltaY))
}

/** 真实点击序列：pointerdown → pointerup → click（浏览器顺序） */
function tap(wrapper: ReturnType<typeof mountSwipe>): void {
    const root = wrapper.get('.caomei-swipe-action').element
    root.dispatchEvent(pointer('pointerdown', 0, 0))
    document.dispatchEvent(pointer('pointerup', 0, 0))
    root.dispatchEvent(new MouseEvent('click', { bubbles: true }))
}

afterEach(() => {
    document.body.innerHTML = ''
})

describe('CaomeiSwipeAction', () => {
    it('默认收起：内容不位移，动作区仍在 DOM 中', () => {
        const wrapper = mountSwipe()

        expect(content(wrapper).style.transform).toContain('translate3d(0px')
        expect(wrapper.find('.start-action').exists()).toBe(true)
        expect(wrapper.find('.end-action').exists()).toBe(true)
        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBeUndefined()

        wrapper.unmount()
    })

    it('左滑超过阈值展开行尾动作并抛出受控更新', async () => {
        const updates: boolean[] = []
        const wrapper = mountSwipe({
            'onUpdate:open': (value: boolean) => updates.push(value),
        })

        swipe(wrapper, -60)
        await nextTick()

        expect(updates).toEqual([true])
        expect(wrapper.emitted('update:openSide')?.[0]).toEqual(['end'])
        expect(content(wrapper).style.transform).toContain('translate3d(-80px')
        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBe('end')

        wrapper.unmount()
    })

    it('拖动结束后紧随的 click 不会把刚展开的动作区收起', async () => {
        const wrapper = mountSwipe()

        swipe(wrapper, -60)
        await nextTick()
        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBe('end')

        // 浏览器在拖动结束后补发的 click（无前置 pointerdown / pointerup）
        wrapper.get('.caomei-swipe-action').element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
        await nextTick()
        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBe('end')

        wrapper.unmount()
    })

    it('右滑超过阈值展开行首动作', async () => {
        const wrapper = mountSwipe()

        swipe(wrapper, 60)
        await nextTick()

        expect(wrapper.emitted('update:openSide')?.[0]).toEqual(['start'])
        expect(content(wrapper).style.transform).toContain('translate3d(80px')
        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBe('start')

        wrapper.unmount()
    })

    it('未达阈值回弹且不改变开合状态', async () => {
        const updates: boolean[] = []
        const wrapper = mountSwipe({
            'onUpdate:open': (value: boolean) => updates.push(value),
        })

        swipe(wrapper, -20)
        await nextTick()

        expect(updates).toEqual([])
        expect(content(wrapper).style.transform).toContain('translate3d(0px')
        expect(wrapper.emitted('update:openSide')).toBeUndefined()

        wrapper.unmount()
    })

    it('v-model:open 受控：外部打开 / 关闭驱动展开侧与位移', async () => {
        const Parent = defineComponent({
            setup() {
                const open = ref(false)
                const side = ref<'start' | 'end' | null>(null)
                return () => h(CaomeiSwipeAction, {
                    open: open.value,
                    'onUpdate:open': (value: unknown) => { open.value = Boolean(value) },
                    'onUpdate:openSide': (value: unknown) => { side.value = value as 'start' | 'end' | null },
                    actionWidth: 80,
                    threshold: 40,
                }, {
                    default: () => h('span', { class: 'row-body' }, '任务'),
                    start: () => h('button', '完成'),
                    end: () => h('button', '删除'),
                })
            },
        })
        const wrapper = mount(Parent, { attachTo: document.body })

        swipe(wrapper as unknown as ReturnType<typeof mountSwipe>, -60)
        await nextTick()
        await nextTick()

        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBe('end')
        expect(content(wrapper as unknown as ReturnType<typeof mountSwipe>).style.transform).toContain('-80px')

        // 再右滑越过阈值：从行尾切到行首
        swipe(wrapper as unknown as ReturnType<typeof mountSwipe>, 140)
        await nextTick()
        await nextTick()
        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBe('start')

        wrapper.unmount()
    })

    it('受控父级拒绝写回时视觉回退，不出现「模型关闭、视觉打开」', async () => {
        const wrapper = mountSwipe({ open: false, 'onUpdate:open': () => undefined })
        swipe(wrapper, -60)
        await nextTick()
        await nextTick()

        expect(wrapper.emitted('update:open')?.[0]).toEqual([true])
        expect(content(wrapper).style.transform).toContain('translate3d(0px')
        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBeUndefined()

        wrapper.unmount()
    })

    it('外部关闭补发 update:openSide(null)', async () => {
        const wrapper = mountSwipe({ open: true, openSide: 'end' })
        await nextTick()

        await wrapper.setProps({ open: false })
        await nextTick()

        expect(wrapper.emitted('update:openSide')?.at(-1)).toEqual([null])
        expect(content(wrapper).style.transform).toContain('translate3d(0px')

        wrapper.unmount()
    })

    it('固定 openSide 时键盘聚焦对侧仍展开对侧', async () => {
        const wrapper = mountSwipe({ open: true, openSide: 'end' })
        await nextTick()

        await wrapper.get('.caomei-swipe-action__actions--start').trigger('focusin')
        await nextTick()

        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBe('start')
        expect(content(wrapper).style.transform).toContain('translate3d(80px')

        wrapper.unmount()
    })

    it('disabled 时动作区聚焦与点击都不生效', async () => {
        const wrapper = mountSwipe({ disabled: true })

        await wrapper.get('.caomei-swipe-action__actions--end').trigger('focusin')
        await wrapper.get('.end-action').trigger('click')
        await nextTick()

        expect(wrapper.emitted('update:open')).toBeUndefined()
        expect(wrapper.emitted('action')).toBeUndefined()
        expect(content(wrapper).style.transform).toContain('translate3d(0px')

        wrapper.unmount()
    })

    it('已展开时反向滑动越过阈值收起', async () => {
        const wrapper = mountSwipe()
        swipe(wrapper, -60)
        await nextTick()
        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBe('end')

        swipe(wrapper, 60)
        await nextTick()
        await nextTick()
        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBeUndefined()
        expect(content(wrapper).style.transform).toContain('translate3d(0px')

        wrapper.unmount()
    })

    it('pointercancel 恢复手势前的展开态', async () => {
        const wrapper = mountSwipe()
        const root = wrapper.get('.caomei-swipe-action').element

        root.dispatchEvent(pointer('pointerdown', 0, 0))
        document.dispatchEvent(pointer('pointermove', -60, 0))
        document.dispatchEvent(pointer('pointercancel', -60, 0))
        await nextTick()

        expect(content(wrapper).style.transform).toContain('translate3d(0px')
        expect(wrapper.emitted('update:open')).toBeUndefined()

        wrapper.unmount()
    })

    it('垂直占优时放弃横向手势，交给页面滚动', async () => {
        const wrapper = mountSwipe()
        const root = wrapper.get('.caomei-swipe-action').element

        root.dispatchEvent(pointer('pointerdown', 0, 0))
        document.dispatchEvent(pointer('pointermove', -6, 40))
        document.dispatchEvent(pointer('pointerup', -6, 40))
        await nextTick()

        expect(wrapper.emitted('update:open')).toBeUndefined()
        expect(content(wrapper).style.transform).toContain('translate3d(0px')

        wrapper.unmount()
    })

    it('disabled 时不响应滑动', async () => {
        const wrapper = mountSwipe({ disabled: true })

        swipe(wrapper, -60)
        await nextTick()

        expect(wrapper.emitted('update:open')).toBeUndefined()
        expect(wrapper.get('.caomei-swipe-action').attributes('data-disabled')).toBe('true')

        wrapper.unmount()
    })

    it('动作按钮可键盘聚焦：聚焦即展开对应侧', async () => {
        const wrapper = mountSwipe()

        await wrapper.get('.caomei-swipe-action__actions--end').trigger('focusin')
        await nextTick()

        expect(wrapper.emitted('update:openSide')?.[0]).toEqual(['end'])
        expect(content(wrapper).style.transform).toContain('-80px')

        wrapper.unmount()
    })

    it('点击动作抛出 action 并默认收起', async () => {
        const wrapper = mountSwipe()

        swipe(wrapper, -60)
        await nextTick()
        await wrapper.get('.end-action').trigger('click')
        await nextTick()

        const payload = wrapper.emitted('action')?.[0]?.[0] as { side: string, originalEvent: MouseEvent }
        expect(payload.side).toBe('end')
        expect(payload.originalEvent).toBeInstanceOf(MouseEvent)
        expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
        expect(content(wrapper).style.transform).toContain('translate3d(0px')

        wrapper.unmount()
    })

    it('autoClose=false 时点击动作保持展开', async () => {
        const wrapper = mountSwipe({ autoClose: false })

        await wrapper.get('.caomei-swipe-action__actions--end').trigger('focusin')
        await wrapper.get('.end-action').trigger('click')
        await nextTick()

        expect(wrapper.emitted('action')).toHaveLength(1)
        expect(wrapper.get('.caomei-swipe-action').attributes('data-open-side')).toBe('end')

        wrapper.unmount()
    })

    it('展开时点击内容收起，Escape 也收起', async () => {
        const wrapper = mountSwipe()

        swipe(wrapper, -60)
        await nextTick()
        // 400ms 大于 CLICK_SUPPRESS_MS（350ms），越过拖动后的点击抑制窗口
        await new Promise((resolve) => setTimeout(resolve, 400))
        tap(wrapper)
        await nextTick()
        expect(content(wrapper).style.transform).toContain('translate3d(0px')

        swipe(wrapper, -60)
        await nextTick()
        await wrapper.get('.caomei-swipe-action').trigger('keydown', { key: 'Escape' })
        await nextTick()
        expect(content(wrapper).style.transform).toContain('translate3d(0px')

        wrapper.unmount()
    })
})
