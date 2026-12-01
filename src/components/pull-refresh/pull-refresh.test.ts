import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { CaomeiPullRefresh } from './index'

function touch(type: string, y: number): Event {
    const event = new Event(type, { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'touches', { value: type === 'touchend' ? [] : [{ clientY: y }] })
    return event
}

function mountRefresh(props: Record<string, unknown> = {}) {
    return mount(CaomeiPullRefresh, {
        attachTo: document.body,
        props: { threshold: 60, max: 120, indicatorHeight: 48, ...props },
        slots: { default: () => '列表内容' },
    })
}

function rootOf(wrapper: ReturnType<typeof mountRefresh>): HTMLElement {
    return wrapper.get('.caomei-pull-refresh').element as HTMLElement
}

function pull(wrapper: ReturnType<typeof mountRefresh>, deltaY: number): void {
    const root = rootOf(wrapper)
    root.dispatchEvent(touch('touchstart', 100))
    root.dispatchEvent(touch('touchmove', 100 + deltaY))
    root.dispatchEvent(touch('touchend', 100 + deltaY))
}

function indicatorHeight(wrapper: ReturnType<typeof mountRefresh>): string {
    return (wrapper.get('.caomei-pull-refresh__indicator').element as HTMLElement).style.height
}

afterEach(() => {
    document.body.innerHTML = ''
})

describe('CaomeiPullRefresh', () => {
    it('初始为 idle，指示区收起', () => {
        const wrapper = mountRefresh()

        expect(wrapper.get('.caomei-pull-refresh').attributes('data-state')).toBe('idle')
        expect(indicatorHeight(wrapper)).toBe('0px')
        expect(wrapper.get('.caomei-pull-refresh__indicator').attributes('role')).toBe('status')

        wrapper.unmount()
    })

    it('下拉未达阈值回弹，不触发刷新', async () => {
        const wrapper = mountRefresh()
        const root = rootOf(wrapper)

        root.dispatchEvent(touch('touchstart', 100))
        root.dispatchEvent(touch('touchmove', 130))
        await nextTick()
        expect(wrapper.get('.caomei-pull-refresh').attributes('data-state')).toBe('pulling')
        expect(indicatorHeight(wrapper)).toBe('30px')

        root.dispatchEvent(touch('touchend', 130))
        await nextTick()
        expect(wrapper.emitted('refresh')).toBeUndefined()
        expect(indicatorHeight(wrapper)).toBe('0px')
        expect(wrapper.get('.caomei-pull-refresh').attributes('data-state')).toBe('idle')

        wrapper.unmount()
    })

    it('达到阈值时进入 release，松手触发 refresh 并进入 refreshing', async () => {
        const wrapper = mountRefresh()
        const root = rootOf(wrapper)

        root.dispatchEvent(touch('touchstart', 100))
        root.dispatchEvent(touch('touchmove', 180))
        await nextTick()
        expect(wrapper.get('.caomei-pull-refresh').attributes('data-state')).toBe('release')

        root.dispatchEvent(touch('touchend', 180))
        await nextTick()

        expect(wrapper.emitted('refresh')).toHaveLength(1)
        expect(wrapper.emitted('update:refreshing')?.[0]).toEqual([true])
        expect(wrapper.get('.caomei-pull-refresh').attributes('data-state')).toBe('refreshing')
        expect(indicatorHeight(wrapper)).toBe('48px')

        // 父级置回 false 后回到 idle（失败 / 完成同一路径）
        await wrapper.setProps({ refreshing: true })
        await wrapper.setProps({ refreshing: false })
        await nextTick()
        expect(wrapper.get('.caomei-pull-refresh').attributes('data-state')).toBe('idle')
        expect(indicatorHeight(wrapper)).toBe('0px')

        wrapper.unmount()
    })

    it('refreshing 由父级置回 false 后指示区回弹（失败 / 完成同一路径）', async () => {
        const wrapper = mountRefresh({ refreshing: true })

        expect(wrapper.get('.caomei-pull-refresh').attributes('data-state')).toBe('refreshing')
        await wrapper.setProps({ refreshing: false })
        await nextTick()

        expect(wrapper.get('.caomei-pull-refresh').attributes('data-state')).toBe('idle')
        expect(indicatorHeight(wrapper)).toBe('0px')

        wrapper.unmount()
    })

    it('disabled 时不响应下拉', async () => {
        const wrapper = mountRefresh({ disabled: true })

        pull(wrapper, 80)
        await nextTick()

        expect(wrapper.emitted('refresh')).toBeUndefined()
        expect(indicatorHeight(wrapper)).toBe('0px')

        wrapper.unmount()
    })

    it('滚动容器离开顶部时不接管手势', async () => {
        const wrapper = mountRefresh()
        Object.defineProperty(rootOf(wrapper), 'scrollTop', { value: 120, configurable: true, writable: true })

        pull(wrapper, 80)
        await nextTick()

        expect(wrapper.emitted('refresh')).toBeUndefined()
        expect(indicatorHeight(wrapper)).toBe('0px')

        wrapper.unmount()
    })

    it('上滑不触发刷新', async () => {
        const wrapper = mountRefresh()

        pull(wrapper, -80)
        await nextTick()

        expect(wrapper.emitted('refresh')).toBeUndefined()
        expect(indicatorHeight(wrapper)).toBe('0px')

        wrapper.unmount()
    })

    it('刷新中再次下拉不重复触发', async () => {
        const wrapper = mountRefresh({ refreshing: true })

        pull(wrapper, 80)
        await nextTick()

        expect(wrapper.emitted('refresh')).toBeUndefined()

        wrapper.unmount()
    })
})
