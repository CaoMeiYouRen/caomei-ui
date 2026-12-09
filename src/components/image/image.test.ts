import { enableAutoUnmount, mount } from '@vue/test-utils'
import { computed, defineComponent, h, markRaw, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { caomeiLocaleKey } from '../../composables/use-locale'
import { caomeiLocales } from '../../locale'
import { CaomeiImage } from './index'

enableAutoUnmount(afterEach)

type IOCallback = ConstructorParameters<typeof IntersectionObserver>[0]

class MockIntersectionObserver {
    static instances: MockIntersectionObserver[] = []

    callback: IOCallback
    observe = vi.fn()
    disconnect = vi.fn()
    unobserve = vi.fn()
    root = null
    rootMargin = ''
    thresholds = []

    constructor(callback: IOCallback) {
        this.callback = callback
        MockIntersectionObserver.instances.push(this)
    }

    trigger(isIntersecting: boolean): void {
        this.callback(
            [{ isIntersecting }] as IntersectionObserverEntry[],
            this as unknown as IntersectionObserver,
        )
    }

    takeRecords(): IntersectionObserverEntry[] {
        return []
    }
}

const originalIntersectionObserver = globalThis.IntersectionObserver

beforeEach(() => {
    MockIntersectionObserver.instances = []
    globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver
    document.body.innerHTML = ''
})

afterEach(() => {
    globalThis.IntersectionObserver = originalIntersectionObserver
})

function mountImage(props: Record<string, unknown> = {}, options: Record<string, unknown> = {}) {
    return mount(CaomeiImage, {
        props: { src: '/a.png', ...props },
        ...options,
    })
}

/** 加载图片，把组件推进到可点击预览的已加载状态 */
async function loadImage(wrapper: ReturnType<typeof mountImage>): Promise<void> {
    await wrapper.get('img').trigger('load')
    await nextTick()
}

function getPreviewDialog(): HTMLElement | null {
    return document.querySelector('[role="dialog"]')
}

/** 预览遮罩经 Reka Presence 挂载 / 卸载，需多等一拍让状态落地 */
async function settle(): Promise<void> {
    await nextTick()
    await nextTick()
}

async function openPreview(wrapper: ReturnType<typeof mountImage>): Promise<void> {
    await loadImage(wrapper)
    await wrapper.get('.caomei-image__preview-trigger').trigger('click')
    await settle()
}

/** 临时伪造图片已完成 / 尺寸状态，用于模拟 SSR 直出后水合的场景 */
function stubImageState(complete: boolean, naturalWidth: number): () => void {
    const completeDescriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'complete')
    const naturalWidthDescriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'naturalWidth')
    Object.defineProperty(HTMLImageElement.prototype, 'complete', { configurable: true, get: () => complete })
    Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', { configurable: true, get: () => naturalWidth })
    return () => {
        if (completeDescriptor) {
            Object.defineProperty(HTMLImageElement.prototype, 'complete', completeDescriptor)
        }
        if (naturalWidthDescriptor) {
            Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', naturalWidthDescriptor)
        }
    }
}

describe('CaomeiImage', () => {
    it('非懒加载时立即渲染 img 与 alt，并处于加载中状态', () => {
        const wrapper = mountImage({ alt: '示例图' })

        const img = wrapper.get('img')
        expect(img.attributes('src')).toBe('/a.png')
        expect(img.attributes('alt')).toBe('示例图')
        expect(wrapper.get('.caomei-image').classes()).toContain('caomei-image--loading')
        expect(wrapper.find('.caomei-image__placeholder').exists()).toBe(true)
    })

    it('load 后进入已加载状态并移除占位', async () => {
        const wrapper = mountImage()

        await wrapper.get('img').trigger('load')

        expect(wrapper.get('.caomei-image').classes()).toContain('caomei-image--loaded')
        expect(wrapper.find('.caomei-image__placeholder').exists()).toBe(false)
        expect(wrapper.emitted('load')).toHaveLength(1)
    })

    it('error 后显示失败占位并抛出 error', async () => {
        const wrapper = mountImage()

        await wrapper.get('img').trigger('error')

        expect(wrapper.get('.caomei-image').classes()).toContain('caomei-image--error')
        expect(wrapper.find('.caomei-image__placeholder').exists()).toBe(true)
        expect(wrapper.emitted('error')).toHaveLength(1)
    })

    it('ratio 映射容器 aspect-ratio', () => {
        const wrapper = mountImage({ ratio: '16 / 9' })
        expect(wrapper.get('.caomei-image').attributes('style')).toContain('aspect-ratio: 16 / 9')

        const numeric = mountImage({ ratio: 1.5 })
        expect(numeric.get('.caomei-image').attributes('style')).toContain('aspect-ratio: 1.5')
    })

    it('fit 映射图片 object-fit', () => {
        const wrapper = mountImage({ fit: 'contain' })
        expect(wrapper.get('img').attributes('style')).toContain('object-fit: contain')
    })

    it('懒加载时进入视口前不请求图片，进入后渲染 img', async () => {
        const wrapper = mountImage({ lazy: true, ratio: 1 })

        expect(wrapper.find('img').exists()).toBe(false)
        expect(wrapper.find('.caomei-image__placeholder').exists()).toBe(true)
        expect(MockIntersectionObserver.instances).toHaveLength(1)

        MockIntersectionObserver.instances[0].trigger(true)
        await nextTick()

        expect(wrapper.find('img').exists()).toBe(true)
        expect(MockIntersectionObserver.instances[0].disconnect).toHaveBeenCalled()
    })

    it('src 变化时重置为加载中状态', async () => {
        const wrapper = mountImage()
        await wrapper.get('img').trigger('load')
        expect(wrapper.get('.caomei-image').classes()).toContain('caomei-image--loaded')

        await wrapper.setProps({ src: '/b.png' })

        expect(wrapper.get('.caomei-image').classes()).toContain('caomei-image--loading')
    })

    it('loading / error 插槽可自定义占位内容', async () => {
        const wrapper = mount(CaomeiImage, {
            props: { src: '/a.png' },
            slots: {
                loading: '<span class="my-loading">加载中</span>',
                error: '<span class="my-error">加载失败</span>',
            },
        })

        expect(wrapper.get('.my-loading').text()).toBe('加载中')

        await wrapper.get('img').trigger('error')
        expect(wrapper.get('.my-error').text()).toBe('加载失败')
    })

    it('挂载时图片已完成加载则直接进入已加载状态（SSR 水合兜底）', async () => {
        const restore = stubImageState(true, 32)
        try {
            const wrapper = mountImage()
            await nextTick()

            expect(wrapper.get('.caomei-image').classes()).toContain('caomei-image--loaded')
            expect(wrapper.find('.caomei-image__placeholder').exists()).toBe(false)
        } finally {
            restore()
        }
    })

    it('挂载时图片已完成但无尺寸则进入失败状态', async () => {
        const restore = stubImageState(true, 0)
        try {
            const wrapper = mountImage()
            await nextTick()

            expect(wrapper.get('.caomei-image').classes()).toContain('caomei-image--error')
        } finally {
            restore()
        }
    })

    it('class 透传到根元素', () => {
        const wrapper = mountImage({ class: 'custom-image' })
        expect(wrapper.get('.caomei-image').classes()).toContain('custom-image')
    })
})

describe('CaomeiImage preview', () => {
    it('未开启 preview 时不渲染预览入口与遮罩', () => {
        const wrapper = mountImage()

        expect(wrapper.find('.caomei-image__preview-trigger').exists()).toBe(false)
        expect(getPreviewDialog()).toBeNull()
    })

    it('加载成功前不渲染预览入口，加载后才出现', async () => {
        const wrapper = mountImage({ preview: true })

        expect(wrapper.find('.caomei-image__preview-trigger').exists()).toBe(false)
        expect(wrapper.get('.caomei-image').classes()).toContain('caomei-image--loading')

        await loadImage(wrapper)

        expect(wrapper.find('.caomei-image__preview-trigger').exists()).toBe(true)
    })

    it('加载失败时不渲染预览入口', async () => {
        const wrapper = mountImage({ preview: true })

        await wrapper.get('img').trigger('error')
        await nextTick()

        expect(wrapper.find('.caomei-image__preview-trigger').exists()).toBe(false)
    })

    it('点击预览入口打开遮罩、抛出 show，并在放大图中沿用 src 与 alt', async () => {
        const wrapper = mountImage({ preview: true, alt: '示例图' })

        await openPreview(wrapper)

        expect(wrapper.emitted('show')).toEqual([[]])
        const dialog = getPreviewDialog()
        expect(dialog).not.toBeNull()
        expect(dialog?.getAttribute('aria-modal')).toBe('true')
        expect(document.querySelector('.caomei-image__preview-overlay')).not.toBeNull()
        const enlarged = dialog?.querySelector('.caomei-image__preview-img')
        expect(enlarged?.getAttribute('src')).toBe('/a.png')
        expect(enlarged?.getAttribute('alt')).toBe('示例图')
    })

    it('预览入口与关闭按钮使用内建 locale 可访问名', async () => {
        const wrapper = mountImage({ preview: true, alt: '示例图' })
        await loadImage(wrapper)

        expect(wrapper.get('.caomei-image__preview-trigger').attributes('aria-label')).toBe('预览图片')

        await wrapper.get('.caomei-image__preview-trigger').trigger('click')
        await settle()

        expect(document.querySelector('.caomei-image__preview-close')?.getAttribute('aria-label')).toBe('关闭')
    })

    it('预览遮罩的可访问名取内建 locale 文案', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)

        const labelledby = getPreviewDialog()?.getAttribute('aria-labelledby')
        expect(document.getElementById(labelledby as string)?.textContent).toBe('图片预览')
    })

    it('使用注入 locale 的预览文案', async () => {
        const wrapper = mountImage({ preview: true }, {
            global: {
                provide: { [caomeiLocaleKey]: computed(() => caomeiLocales['en-US']) },
            },
        })

        await openPreview(wrapper)

        expect(wrapper.get('.caomei-image__preview-trigger').attributes('aria-label')).toBe('Preview image')
        const labelledby = getPreviewDialog()?.getAttribute('aria-labelledby')
        expect(document.getElementById(labelledby as string)?.textContent).toBe('Image preview')
    })

    it('预览渲染缩放工具条，含五枚按钮与百分比读数', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)

        const toolbar = document.querySelector('.caomei-image__preview-toolbar')
        expect(toolbar?.getAttribute('role')).toBe('group')
        expect(toolbar?.getAttribute('aria-label')).toBe('缩放工具条')
        const buttons = document.querySelectorAll('.caomei-image__preview-zoom-button')
        expect(buttons).toHaveLength(5)
        expect(buttons[0].getAttribute('aria-label')).toBe('缩小')
        expect(buttons[2].getAttribute('aria-label')).toBe('放大')
        expect(document.querySelector('.caomei-image__preview-zoom-reset')?.textContent).toBe('100%')
    })

    it('放大 / 缩小按步长改变比例并夹取到上下限', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        const buttons = document.querySelectorAll<HTMLButtonElement>('.caomei-image__preview-zoom-button')
        const zoomOut = buttons[0]
        const zoomIn = buttons[2]
        const percent = () => document.querySelector('.caomei-image__preview-zoom-reset')?.textContent

        for (let index = 0; index < 3; index += 1) {
            zoomIn.click()
            await nextTick()
        }
        expect(percent()).toBe('175%')

        for (let index = 0; index < 20; index += 1) {
            zoomOut.click()
            await nextTick()
        }
        // 下限 0.5
        expect(percent()).toBe('50%')
        expect(zoomOut.disabled).toBe(true)
    })

    it('还原按钮回到 100% 并复位 transform', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        const zoomIn = document.querySelectorAll<HTMLButtonElement>('.caomei-image__preview-zoom-button')[2]
        const reset = document.querySelector<HTMLButtonElement>('.caomei-image__preview-zoom-reset') as HTMLButtonElement
        const img = document.querySelector<HTMLElement>('.caomei-image__preview-img') as HTMLElement

        zoomIn.click()
        await nextTick()
        expect(img.style.transform).toContain('scale(1.25)')

        reset.click()
        await nextTick()
        expect(document.querySelector('.caomei-image__preview-zoom-reset')?.textContent).toBe('100%')
        expect(img.style.transform).toContain('scale(1)')
    })

    it('滚轮在舞台上缩放预览图', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        const stage = document.querySelector<HTMLElement>('.caomei-image__preview-stage') as HTMLElement
        stage.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true }))
        await nextTick()

        expect(document.querySelector('.caomei-image__preview-zoom-reset')?.textContent).toBe('110%')
    })

    it('缩放工具条使用注入 locale 的可访问名', async () => {
        const wrapper = mountImage({ preview: true }, {
            global: {
                provide: { [caomeiLocaleKey]: computed(() => caomeiLocales['en-US']) },
            },
        })

        await openPreview(wrapper)

        expect(document.querySelector('.caomei-image__preview-toolbar')?.getAttribute('aria-label')).toBe('Zoom controls')
        const buttons = document.querySelectorAll('.caomei-image__preview-zoom-button')
        expect(buttons[0].getAttribute('aria-label')).toBe('Zoom out')
        expect(buttons[2].getAttribute('aria-label')).toBe('Zoom in')
    })

    it('点击图片外的空白区关闭预览（点击放大图本身不关闭）', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        const stage = document.querySelector<HTMLElement>('.caomei-image__preview-stage') as HTMLElement
        const img = document.querySelector<HTMLElement>('.caomei-image__preview-img') as HTMLElement

        img.dispatchEvent(new MouseEvent('click', { bubbles: true }))
        await settle()
        expect(getPreviewDialog()).not.toBeNull()

        stage.dispatchEvent(new MouseEvent('click', { bubbles: true }))
        await settle()
        expect(getPreviewDialog()).toBeNull()
        expect(wrapper.emitted('hide')).toEqual([[]])
    })

    it('键盘 + / - / 0 调整与还原缩放', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        const content = document.querySelector<HTMLElement>('.caomei-image__preview-content') as HTMLElement
        const percent = () => document.querySelector('.caomei-image__preview-zoom-reset')?.textContent

        content.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true }))
        await nextTick()
        expect(percent()).toBe('125%')

        content.dispatchEvent(new KeyboardEvent('keydown', { key: '-', bubbles: true }))
        await nextTick()
        expect(percent()).toBe('100%')

        content.dispatchEvent(new KeyboardEvent('keydown', { key: '7', bubbles: true }))
        await nextTick()
        expect(percent()).toBe('100%')

        content.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true }))
        content.dispatchEvent(new KeyboardEvent('keydown', { key: '0', bubbles: true }))
        await nextTick()
        expect(percent()).toBe('100%')
    })

    it('工具条包含旋转按钮，按 90° 步进改变 transform', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        const buttons = [...document.querySelectorAll<HTMLButtonElement>('.caomei-image__preview-zoom-button')]
        expect(buttons).toHaveLength(5)
        expect(buttons[3].getAttribute('aria-label')).toBe('向左旋转')
        expect(buttons[4].getAttribute('aria-label')).toBe('向右旋转')

        const img = document.querySelector<HTMLElement>('.caomei-image__preview-img') as HTMLElement
        buttons[4].click()
        await nextTick()
        expect(img.style.transform).toContain('rotate(90deg)')

        buttons[4].click()
        await nextTick()
        expect(img.style.transform).toContain('rotate(180deg)')

        buttons[3].click()
        await nextTick()
        expect(img.style.transform).toContain('rotate(90deg)')
    })

    it('还原按钮同时复位缩放与旋转', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        const buttons = [...document.querySelectorAll<HTMLButtonElement>('.caomei-image__preview-zoom-button')]
        const img = document.querySelector<HTMLElement>('.caomei-image__preview-img') as HTMLElement

        buttons[2].click()
        buttons[4].click()
        await nextTick()
        expect(img.style.transform).toContain('scale(1.25)')
        expect(img.style.transform).toContain('rotate(90deg)')

        buttons[1].click()
        await nextTick()
        expect(document.querySelector('.caomei-image__preview-zoom-reset')?.textContent).toBe('100%')
        expect(img.style.transform).toContain('scale(1)')
        expect(img.style.transform).not.toContain('rotate(90deg)')
    })

    it('键盘 R / Shift+R 旋转', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        const content = document.querySelector<HTMLElement>('.caomei-image__preview-content') as HTMLElement
        const img = document.querySelector<HTMLElement>('.caomei-image__preview-img') as HTMLElement

        content.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', bubbles: true }))
        await nextTick()
        expect(img.style.transform).toContain('rotate(90deg)')

        content.dispatchEvent(new KeyboardEvent('keydown', { key: 'R', shiftKey: true, bubbles: true }))
        await nextTick()
        expect(img.style.transform).toContain('rotate(0deg)')
    })

    it('双指捏合改变缩放比例', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        const stage = document.querySelector<HTMLElement>('.caomei-image__preview-stage') as HTMLElement
        const fire = (type: string, id: number, x: number, y: number) => {
            const event = new Event(type, { bubbles: true, cancelable: true }) as Event & Record<string, unknown>
            Object.assign(event, { pointerId: id, clientX: x, clientY: y })
            stage.dispatchEvent(event)
        }

        fire('pointerdown', 1, 100, 100)
        fire('pointerdown', 2, 200, 100)
        fire('pointermove', 1, 50, 100)
        fire('pointermove', 2, 250, 100)
        await nextTick()

        expect(document.querySelector('.caomei-image__preview-zoom-reset')?.textContent).toBe('200%')
    })

    it('点击关闭按钮关闭遮罩并抛出 hide', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        ;(document.querySelector('.caomei-image__preview-close') as HTMLElement).click()
        await settle()

        expect(getPreviewDialog()).toBeNull()
        expect(wrapper.emitted('hide')).toEqual([[]])
    })

    it('按下 Escape 关闭遮罩（提示打开时先关提示）', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        /*
         * 遮罩内的关闭按钮带内建提示。happy-dom 没有 `:focus-visible` 启发式，程序化聚焦即判定为键盘聚焦，
         * 提示会在打开遮罩时一并展开；此时第一次 Esc 只关提示（真实浏览器同此分层：提示层先于遮罩关闭），
         * 第二次才关遮罩。真实浏览器里程序化聚焦不弹提示（`ignoreNonKeyboardFocus`），一次即关。
         */
        expect(document.querySelector('.caomei-tooltip__content[data-state*="open"]')).not.toBeNull()
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        await settle()
        expect(document.querySelector('.caomei-tooltip__content[data-state*="open"]')).toBeNull()
        expect(getPreviewDialog()).not.toBeNull()

        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        await settle()

        expect(getPreviewDialog()).toBeNull()
        expect(wrapper.emitted('hide')).toEqual([[]])
    })

    it('preview 由真转假时收回已打开的遮罩', async () => {
        const wrapper = mountImage({ preview: true })

        await openPreview(wrapper)
        expect(getPreviewDialog()).not.toBeNull()

        await wrapper.setProps({ preview: false })
        await settle()

        expect(getPreviewDialog()).toBeNull()
        expect(wrapper.emitted('hide')).toEqual([[]])
    })

    it('位移指示器使用默认 Eye 图标，可用 previewIcon 覆盖', async () => {
        const CustomIcon = markRaw(defineComponent({
            name: 'CustomPreviewIcon',
            render: () => h('span', { class: 'custom-preview-icon' }),
        }))

        const withDefault = mountImage({ preview: true })
        await loadImage(withDefault)
        expect(withDefault.find('.caomei-image__preview-trigger svg').exists()).toBe(true)
        withDefault.unmount()

        const withCustom = mountImage({ preview: true, previewIcon: CustomIcon })
        await loadImage(withCustom)
        expect(withCustom.find('.custom-preview-icon').exists()).toBe(true)
        expect(withCustom.find('.caomei-image__preview-trigger svg').exists()).toBe(false)
    })

    it('indicatoricon 插槽整体替换指示器内容', async () => {
        const wrapper = mountImage({ preview: true }, {
            slots: { indicatoricon: '<span class="my-indicator">放大</span>' },
        })

        expect(wrapper.find('.my-indicator').exists()).toBe(false)

        await loadImage(wrapper)

        expect(wrapper.get('.my-indicator').text()).toBe('放大')
        expect(wrapper.find('.caomei-image__preview-trigger svg').exists()).toBe(false)
    })

    it('关闭后焦点回到预览入口（覆盖打开前入口未获焦的路径）', async () => {
        const wrapper = mountImage({ preview: true }, { attachTo: document.body })
        await loadImage(wrapper)

        const trigger = wrapper.get('.caomei-image__preview-trigger')
        expect(document.activeElement).not.toBe(trigger.element)

        await trigger.trigger('click')
        await settle()

        ;(document.querySelector('.caomei-image__preview-close') as HTMLElement).click()
        await settle()

        expect(document.activeElement).toBe(trigger.element)
    })
})
