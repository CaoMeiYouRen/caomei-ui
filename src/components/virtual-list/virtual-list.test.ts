import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { renderToString } from 'vue/server-renderer'
import { ResizeObserverStub, resetResizeObserverStub } from '../../../test/helpers/resize-observer'
import { CaomeiVirtualList } from './index'

/**
 * 组件接线与窗口计算：导出、视口尺寸、渲染窗口上界、空态与 SSR。
 *
 * happy-dom 没有布局引擎，`offsetHeight` 恒为 0；用例给滚动视口覆写几何读数并触发
 * `ResizeObserver` 替身，等价于真实浏览器里「容器有高度」。更细的 overscan / 动态行高 /
 * 真实浏览器行为由定向 E2E 与扩展用例覆盖。
 */

const VIEWPORT_HEIGHT = 300
const ITEM_HEIGHT = 28
const OVERSCAN = 2
const WINDOW_UPPER_BOUND = Math.ceil(VIEWPORT_HEIGHT / ITEM_HEIGHT) + OVERSCAN * 2 + 2

const mountedWrappers: { unmount: () => void }[] = []

beforeEach(() => {
    resetResizeObserverStub()
    vi.stubGlobal('ResizeObserver', ResizeObserverStub)
})

afterEach(() => {
    vi.unstubAllGlobals()
    for (const wrapper of mountedWrappers.splice(0)) {
        wrapper.unmount()
    }
    document.body.innerHTML = ''
})

async function settle(): Promise<void> {
    await nextTick()
    await nextTick()
    await nextTick()
}

/** 给滚动视口一个可视高度并触发测量（等价于真实浏览器里的容器尺寸）。 */
async function measureViewport(wrapper: ReturnType<typeof mount>): Promise<HTMLElement> {
    const viewport = wrapper.find('[data-reka-scroll-area-viewport]').element as HTMLElement
    Object.defineProperty(viewport, 'offsetHeight', { configurable: true, value: VIEWPORT_HEIGHT })
    Object.defineProperty(viewport, 'offsetWidth', { configurable: true, value: 400 })
    Object.defineProperty(viewport, 'clientHeight', { configurable: true, value: VIEWPORT_HEIGHT })
    for (const observer of ResizeObserverStub.instances) {
        observer.trigger()
    }
    await settle()
    return viewport
}

function mountList(items: string[], options: { overscan?: number } = {}) {
    const wrapper = mount(CaomeiVirtualList, {
        props: {
            items,
            itemHeight: ITEM_HEIGHT,
            height: VIEWPORT_HEIGHT,
            overscan: options.overscan ?? OVERSCAN,
        },
        slots: {
            default: ({ item }: { item: unknown }) => h('div', { class: 'virtual-row' }, String(item)),
        },
        attachTo: document.body,
    })
    mountedWrappers.push(wrapper)
    return wrapper
}

describe('CaomeiVirtualList 窗口计算', () => {
    it('视口高度跟随 height，虚拟层高度等于条目数 × 行高', async () => {
        const wrapper = mountList(Array.from({ length: 1000 }, (_, index) => `row-${index}`))
        const viewport = await measureViewport(wrapper)

        expect(viewport.style.height).toBe('100%')
        expect((wrapper.find('.caomei-virtual-list').element as HTMLElement).style.height).toBe(`${VIEWPORT_HEIGHT}px`)
        const layer = wrapper.find('[data-reka-virtualizer]').element as HTMLElement
        expect(layer.style.height).toBe(`${1000 * ITEM_HEIGHT}px`)
    })

    it('大列表只渲染可视窗口附近的行', async () => {
        const wrapper = mountList(Array.from({ length: 1000 }, (_, index) => `row-${index}`))
        await measureViewport(wrapper)

        const rendered = wrapper.findAll('.virtual-row')
        expect(rendered.length, '必须真实渲染出可视行').toBeGreaterThan(0)
        expect(
            rendered.length,
            '渲染行数不得超过「可视行数 + overscan × 2」上界',
        ).toBeLessThanOrEqual(WINDOW_UPPER_BOUND)
    })

    it('overscan 增大时渲染窗口随之扩大', async () => {
        const tight = mountList(Array.from({ length: 1000 }, (_, index) => `row-${index}`), { overscan: 0 })
        await measureViewport(tight)
        const tightCount = tight.findAll('.virtual-row').length

        const loose = mountList(Array.from({ length: 1000 }, (_, index) => `row-${index}`), { overscan: 10 })
        await measureViewport(loose)
        const looseCount = loose.findAll('.virtual-row').length

        expect(looseCount).toBeGreaterThan(tightCount)
    })

    it('estimateSize 回调参与总高度计算（动态行高）', async () => {
        const wrapper = mount(CaomeiVirtualList, {
            props: {
                items: Array.from({ length: 100 }, (_, index) => `row-${index}`),
                estimateSize: (index: number): number => (index % 2 === 0 ? 20 : 40),
                height: VIEWPORT_HEIGHT,
                overscan: OVERSCAN,
            },
            slots: {
                default: ({ item }: { item: unknown }) => h('div', { class: 'virtual-row' }, String(item)),
            },
            attachTo: document.body,
        })
        mountedWrappers.push(wrapper)
        await measureViewport(wrapper)

        const layer = wrapper.find('[data-reka-virtualizer]').element as HTMLElement
        expect(layer.style.height).toBe(`${50 * 20 + 50 * 40}px`)
    })
})

describe('CaomeiVirtualList 状态', () => {
    it('空数组进入空态并复用当前语言文案', () => {
        const wrapper = mount(CaomeiVirtualList, { props: { items: [] } })
        mountedWrappers.push(wrapper)

        const empty = wrapper.get('.caomei-virtual-list__empty')
        expect(empty.attributes('role')).toBe('status')
        expect(empty.text()).toBe('暂无数据')
        expect(wrapper.find('[data-reka-virtualizer]').exists()).toBe(false)
    })

    it('空态插槽与 emptyText 优先于默认文案', () => {
        const withText = mount(CaomeiVirtualList, { props: { items: [], emptyText: '还没有数据' } })
        mountedWrappers.push(withText)
        expect(withText.get('.caomei-virtual-list__empty').text()).toBe('还没有数据')

        const withSlot = mount(CaomeiVirtualList, {
            props: { items: [] },
            slots: { empty: '自定义空态' },
        })
        mountedWrappers.push(withSlot)
        expect(withSlot.get('.caomei-virtual-list__empty').text()).toBe('自定义空态')
    })

    it('SSR 渲染不报错', async () => {
        const html = await renderToString(h(CaomeiVirtualList, {
            items: ['一', '二', '三'],
            height: 180,
        }, {
            default: ({ item }: { item: unknown }) => h('div', String(item)),
        }))

        expect(html).toContain('caomei-virtual-list')
        expect(html).toContain('data-reka-scroll-area-viewport')
    })
})
