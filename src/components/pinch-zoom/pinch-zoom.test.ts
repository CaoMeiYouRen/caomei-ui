import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { CaomeiPinchZoom } from './index'

/** 构造指针事件：happy-dom 不保证提供 PointerEvent 构造器，用 MouseEvent 补齐指针字段 */
function pointer(
    type: string,
    { x = 0, y = 0, id = 1, button = 0, pointerType = 'touch' }: { x?: number, y?: number, id?: number, button?: number, pointerType?: string } = {},
): MouseEvent {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button })
    Object.defineProperty(event, 'pointerId', { value: id })
    Object.defineProperty(event, 'pointerType', { value: pointerType })
    return event
}

function mountZoom(props: Record<string, unknown> = {}) {
    return mount(CaomeiPinchZoom, {
        attachTo: document.body,
        props: { src: '/demo.png', alt: '示例图片', ...props },
    })
}

function stageOf(wrapper: ReturnType<typeof mountZoom>): HTMLElement {
    return wrapper.get('.caomei-pinch-zoom__stage').element as HTMLElement
}

function scaleOf(wrapper: ReturnType<typeof mountZoom>): number {
    return Number(wrapper.get('.caomei-pinch-zoom').attributes('data-scale'))
}

/** happy-dom 无布局：显式给定舞台与图片尺寸，位移余量才可计算 */
function mockSize(wrapper: ReturnType<typeof mountZoom>, size = 200): void {
    const stage = stageOf(wrapper)
    const image = wrapper.get('.caomei-pinch-zoom__image').element as HTMLImageElement
    for (const [element, width, height] of [[stage, size, size], [image, size, size]] as const) {
        Object.defineProperty(element, 'clientWidth', { value: width, configurable: true })
        Object.defineProperty(element, 'clientHeight', { value: height, configurable: true })
    }
}

/** `from` / `to` 为两指初始与结束间距，比值即缩放倍数 */
function pinch(stage: HTMLElement, from: number, to: number, y = 100): void {
    stage.dispatchEvent(pointer('pointerdown', { id: 1, x: 0, y }))
    stage.dispatchEvent(pointer('pointerdown', { id: 2, x: from, y }))
    stage.dispatchEvent(pointer('pointermove', { id: 2, x: to, y }))
}

afterEach(() => {
    document.body.innerHTML = ''
})

describe('CaomeiPinchZoom', () => {
    it('渲染图片与三个可访问控件，初始倍数为 1', () => {
        const wrapper = mountZoom()

        expect(wrapper.get('img').attributes('src')).toBe('/demo.png')
        expect(wrapper.get('img').attributes('alt')).toBe('示例图片')
        expect(wrapper.findAll('.caomei-pinch-zoom__button')).toHaveLength(3)
        expect(wrapper.get('.caomei-pinch-zoom__stage').attributes('aria-label')).toBe('图片缩放')
        expect(scaleOf(wrapper)).toBe(1)

        wrapper.unmount()
    })

    it('按钮放大 / 缩小 / 复位并遵守禁用态', async () => {
        const wrapper = mountZoom({ max: 2 })
        const [zoomOut, reset, zoomIn] = wrapper.findAll('.caomei-pinch-zoom__button')

        expect(zoomOut.attributes('disabled')).toBeDefined()

        await zoomIn.trigger('click')
        expect(scaleOf(wrapper)).toBeCloseTo(1.5)
        expect(zoomOut.attributes('disabled')).toBeUndefined()

        await zoomIn.trigger('click')
        expect(scaleOf(wrapper)).toBe(2)
        expect(zoomIn.attributes('disabled')).toBeDefined()

        await reset.trigger('click')
        expect(scaleOf(wrapper)).toBe(1)

        wrapper.unmount()
    })

    it('键盘 + / - / 0 控制倍数', async () => {
        const wrapper = mountZoom()
        const stage = stageOf(wrapper)

        stage.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true }))
        await nextTick()
        expect(scaleOf(wrapper)).toBeCloseTo(1.5)

        stage.dispatchEvent(new KeyboardEvent('keydown', { key: '-', bubbles: true }))
        await nextTick()
        expect(scaleOf(wrapper)).toBe(1)

        stage.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true }))
        stage.dispatchEvent(new KeyboardEvent('keydown', { key: '0', bubbles: true }))
        await nextTick()
        expect(scaleOf(wrapper)).toBe(1)

        wrapper.unmount()
    })

    it('双指捏合放大并按 max 钳位', async () => {
        const wrapper = mountZoom({ max: 2.5 })
        const stage = stageOf(wrapper)

        pinch(stage, 100, 200)
        await nextTick()
        expect(scaleOf(wrapper)).toBe(2)

        stage.dispatchEvent(pointer('pointermove', { id: 2, x: 400 }))
        await nextTick()
        expect(scaleOf(wrapper)).toBe(2.5)

        wrapper.unmount()
    })

    it('双指捏合缩小按 min 钳位', async () => {
        const wrapper = mountZoom()
        const stage = stageOf(wrapper)

        pinch(stage, 100, 10)
        await nextTick()
        expect(scaleOf(wrapper)).toBe(1)

        wrapper.unmount()
    })

    it('第三指介入不改变倍数', async () => {
        const wrapper = mountZoom({ max: 4 })
        const stage = stageOf(wrapper)

        pinch(stage, 100, 200)
        await nextTick()
        expect(scaleOf(wrapper)).toBe(2)

        stage.dispatchEvent(pointer('pointerdown', { id: 3, x: 500, y: 100 }))
        stage.dispatchEvent(pointer('pointermove', { id: 3, x: 900, y: 100 }))
        await nextTick()
        expect(scaleOf(wrapper)).toBe(2)

        wrapper.unmount()
    })

    it('三指介入后抬起原指，倍数与位移都不跳变', async () => {
        const wrapper = mountZoom({ max: 4 })
        mockSize(wrapper)
        const stage = stageOf(wrapper)

        pinch(stage, 100, 200)
        await nextTick()
        expect(scaleOf(wrapper)).toBe(2)

        const image = wrapper.get('.caomei-pinch-zoom__image').element as HTMLElement
        expect(image.style.transform).toContain('translate3d(50px')

        stage.dispatchEvent(pointer('pointerdown', { id: 3, x: 500 }))
        stage.dispatchEvent(pointer('pointerup', { id: 1, x: 0 }))
        stage.dispatchEvent(pointer('pointermove', { id: 2, x: 210 }))
        await nextTick()

        expect(scaleOf(wrapper)).toBe(2)
        expect(image.style.transform).toContain('translate3d(60px')

        wrapper.unmount()
    })

    it('放大后拖动，位移夹取到可移动余量', async () => {
        const wrapper = mountZoom({ max: 4 })
        mockSize(wrapper)
        const stage = stageOf(wrapper)

        await wrapper.findAll('.caomei-pinch-zoom__button')[2].trigger('click')
        await nextTick()

        stage.dispatchEvent(pointer('pointerdown', { id: 1, x: 100, y: 100 }))
        stage.dispatchEvent(pointer('pointermove', { id: 1, x: 600, y: 100 }))
        await nextTick()

        const image = wrapper.get('.caomei-pinch-zoom__image').element as HTMLElement
        // scale 1.5、舞台与图片均 200px：横向余量 (200×1.5−200)/2 = 50
        expect(image.style.transform).toContain('translate3d(50px')

        wrapper.unmount()
    })

    it('未放大时拖动不产生位移', async () => {
        const wrapper = mountZoom()
        mockSize(wrapper)
        const stage = stageOf(wrapper)

        stage.dispatchEvent(pointer('pointerdown', { id: 1, x: 100, y: 100 }))
        stage.dispatchEvent(pointer('pointermove', { id: 1, x: 180, y: 100 }))
        await nextTick()

        const image = wrapper.get('.caomei-pinch-zoom__image').element as HTMLElement
        expect(image.style.transform).toContain('translate3d(0px')

        wrapper.unmount()
    })

    it('取消事件后位移收敛到合法范围', async () => {
        const wrapper = mountZoom({ max: 4 })
        mockSize(wrapper)
        const stage = stageOf(wrapper)

        await wrapper.findAll('.caomei-pinch-zoom__button')[2].trigger('click')
        stage.dispatchEvent(pointer('pointerdown', { id: 1, x: 100, y: 100 }))
        stage.dispatchEvent(pointer('pointermove', { id: 1, x: 100, y: 600 }))
        stage.dispatchEvent(pointer('pointercancel', { id: 1, x: 100, y: 600 }))
        await nextTick()

        const image = wrapper.get('.caomei-pinch-zoom__image').element as HTMLElement
        expect(image.style.transform).toContain('translate3d(0px, 50px')

        wrapper.unmount()
    })

    it('鼠标双击复位到最小倍数', async () => {
        const wrapper = mountZoom({ doubleTapScale: 2 })
        const stage = stageOf(wrapper)

        await wrapper.findAll('.caomei-pinch-zoom__button')[2].trigger('click')
        expect(scaleOf(wrapper)).toBeCloseTo(1.5)

        stage.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
        await nextTick()
        expect(scaleOf(wrapper)).toBe(1)

        wrapper.unmount()
    })

    it('触摸双击只切换一次，并抑制浏览器合成的 dblclick', async () => {
        const wrapper = mountZoom({ doubleTapScale: 2 })
        const stage = stageOf(wrapper)

        for (let index = 0; index < 2; index += 1) {
            stage.dispatchEvent(pointer('pointerdown', { id: 1, x: 100, y: 100 }))
            stage.dispatchEvent(pointer('pointerup', { id: 1, x: 100, y: 100 }))
        }
        await nextTick()
        expect(scaleOf(wrapper)).toBe(2)

        stage.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
        await nextTick()
        expect(scaleOf(wrapper)).toBe(2)

        wrapper.unmount()
    })

    it('受控 scale 变化写回父级', async () => {
        const onUpdate = vi.fn()
        const wrapper = mountZoom({ scale: 1, 'onUpdate:scale': onUpdate })

        await wrapper.findAll('.caomei-pinch-zoom__button')[2].trigger('click')
        expect(onUpdate).toHaveBeenCalledWith(1.5)

        wrapper.unmount()
    })

    it('外部写入的倍数被钳位到 max', async () => {
        const wrapper = mountZoom({ scale: 99, max: 4 })

        await nextTick()
        expect(scaleOf(wrapper)).toBe(4)

        wrapper.unmount()
    })

    it('min 大于 1 时初始倍数收敛到 min', async () => {
        const wrapper = mountZoom({ min: 2 })

        await nextTick()
        expect(scaleOf(wrapper)).toBe(2)

        wrapper.unmount()
    })

    it('禁用态下按钮、键盘与手势都不改变倍数', async () => {
        const wrapper = mountZoom({ disabled: true })
        const stage = stageOf(wrapper)
        const [zoomOut, reset, zoomIn] = wrapper.findAll('.caomei-pinch-zoom__button')

        expect(zoomIn.attributes('disabled')).toBeDefined()
        expect(zoomOut.attributes('disabled')).toBeDefined()
        expect(reset.attributes('disabled')).toBeDefined()

        stage.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true }))
        pinch(stage, 100, 300)
        await nextTick()

        expect(scaleOf(wrapper)).toBe(1)

        wrapper.unmount()
    })

    it('双指取消后倍数保持并收敛位移', async () => {
        const wrapper = mountZoom({ max: 4 })
        mockSize(wrapper)
        const stage = stageOf(wrapper)

        pinch(stage, 100, 200)
        stage.dispatchEvent(pointer('pointercancel', { id: 1, x: 0 }))
        stage.dispatchEvent(pointer('pointercancel', { id: 2, x: 200 }))
        await nextTick()

        const image = wrapper.get('.caomei-pinch-zoom__image').element as HTMLElement
        expect(scaleOf(wrapper)).toBe(2)
        expect(image.style.transform).toContain('translate3d(50px, 0px')

        wrapper.unmount()
    })

    it('SSR 渲染不访问 window', async () => {
        const html = await renderToString(createSSRApp({
            render: () => h(CaomeiPinchZoom, { src: '/demo.png', alt: '示例图片' }),
        }))

        expect(html).toContain('/demo.png')
        expect(html).toContain('aria-label="放大"')
    })
})
