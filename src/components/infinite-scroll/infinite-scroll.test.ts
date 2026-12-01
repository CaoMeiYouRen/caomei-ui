import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { CaomeiInfiniteScroll } from './index'

type ObserverCallback = ConstructorParameters<typeof IntersectionObserver>[0]

class ObserverStub {
    static instances: ObserverStub[] = []

    callback: ObserverCallback

    options: IntersectionObserverInit | undefined

    observed: Element[] = []

    disconnect = vi.fn()

    unobserve = vi.fn()

    constructor(callback: ObserverCallback, options?: IntersectionObserverInit) {
        this.callback = callback
        this.options = options
        ObserverStub.instances.push(this)
    }

    observe(element: Element): void {
        this.observed.push(element)
    }

    trigger(isIntersecting = true): void {
        this.callback([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
    }

    static latest(): ObserverStub {
        const instance = ObserverStub.instances.at(-1)
        if (!instance) {
            throw new Error('未创建 IntersectionObserver')
        }
        return instance
    }
}

function mountScroll(props: Record<string, unknown> = {}, slots: Record<string, () => unknown> = {}) {
    return mount(CaomeiInfiniteScroll, {
        attachTo: document.body,
        props,
        slots: { default: () => '列表内容', ...slots },
    })
}

beforeEach(() => {
    ObserverStub.instances = []
    vi.stubGlobal('IntersectionObserver', ObserverStub)
})

afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
})

describe('CaomeiInfiniteScroll', () => {
    it('哨兵进入视口且空闲时触发 load', async () => {
        const wrapper = mountScroll()
        await nextTick()
        await nextTick()

        ObserverStub.latest().trigger(true)
        expect(wrapper.emitted('load')).toHaveLength(1)

        wrapper.unmount()
    })

    it('loading / finished / error 时不触发 load', async () => {
        for (const prop of ['loading', 'finished', 'error'] as const) {
            ObserverStub.instances = []
            const wrapper = mountScroll({ [prop]: true })
            await nextTick()
            await nextTick()
            ObserverStub.latest().trigger(true)
            expect(wrapper.emitted('load'), `${prop} 时不应触发`).toBeUndefined()
            wrapper.unmount()
        }
    })

    it('失败态显示重试入口并抛 retry', async () => {
        const wrapper = mountScroll({ error: true })

        expect(wrapper.get('.caomei-infinite-scroll').attributes('data-state')).toBe('error')
        expect(wrapper.text()).toContain('加载失败')

        await wrapper.get('.caomei-infinite-scroll__retry').trigger('click')
        expect(wrapper.emitted('retry')).toHaveLength(1)
        expect(wrapper.emitted('load')).toBeUndefined()

        wrapper.unmount()
    })

    it('加载中与加载完毕显示对应文案，可用插槽覆盖', () => {
        const loading = mountScroll({ loading: true })
        expect(loading.get('.caomei-infinite-scroll').attributes('data-state')).toBe('loading')
        expect(loading.text()).toContain('加载中')
        loading.unmount()

        const finished = mountScroll({ finished: true })
        expect(finished.text()).toContain('没有更多了')
        finished.unmount()

        const custom = mountScroll({ finished: true }, { finished: () => '到底了' })
        expect(custom.text()).toContain('到底了')
        custom.unmount()
    })

    it('disabled 时不创建观察器', async () => {
        const wrapper = mountScroll({ disabled: true })
        await nextTick()
        await nextTick()

        expect(ObserverStub.instances).toHaveLength(0)
        expect(wrapper.get('.caomei-infinite-scroll').attributes('data-disabled')).toBe('true')

        wrapper.unmount()
    })

    it('rootMargin 与 root 透传到 IntersectionObserver', async () => {
        const root = document.createElement('div')
        const wrapper = mountScroll({ rootMargin: '0px 0px 12px 0px', root })
        await nextTick()
        await nextTick()

        const options = ObserverStub.latest().options
        expect(options?.rootMargin).toBe('0px 0px 12px 0px')
        expect(options?.root).toBe(root)

        wrapper.unmount()
    })

    it('卸载时断开观察器', async () => {
        const wrapper = mountScroll()
        await nextTick()
        await nextTick()
        const observer = ObserverStub.latest()

        wrapper.unmount()
        expect(observer.disconnect).toHaveBeenCalled()
    })

    it('状态回到空闲后重新观察，仍在视口内可再次触发', async () => {
        const wrapper = mountScroll({ loading: true })
        await nextTick()
        await nextTick()
        ObserverStub.latest().trigger(true)
        expect(wrapper.emitted('load')).toBeUndefined()

        await wrapper.setProps({ loading: false })
        await nextTick()
        await nextTick()
        ObserverStub.latest().trigger(true)

        expect(wrapper.emitted('load')).toHaveLength(1)
        wrapper.unmount()
    })
})
