import { afterEach, describe, expect, it } from 'vitest'
import {
    resetVisualViewportTracking,
    trackVisualViewportHeight,
    VISUAL_VIEWPORT_BOTTOM_INSET_VAR,
    VISUAL_VIEWPORT_HEIGHT_VAR,
} from './use-visual-viewport-height'

interface FakeViewport {
    height: number
    offsetTop: number
    addEventListener: (type: string, handler: () => void) => void
    removeEventListener: (type: string, handler: () => void) => void
}

function installFakeViewport(height = 800, offsetTop = 0): { viewport: FakeViewport, resize: () => void } {
    const listeners = new Set<() => void>()
    const viewport: FakeViewport = {
        height,
        offsetTop,
        addEventListener: (_type, handler) => {
            listeners.add(handler)
        },
        removeEventListener: (_type, handler) => {
            listeners.delete(handler)
        },
    }
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport })
    return {
        viewport,
        resize: () => {
            listeners.forEach((handler) => {
                handler()
            })
        },
    }
}

afterEach(() => {
    resetVisualViewportTracking()
    document.documentElement.style.removeProperty(VISUAL_VIEWPORT_HEIGHT_VAR)
    document.documentElement.style.removeProperty(VISUAL_VIEWPORT_BOTTOM_INSET_VAR)
    Reflect.deleteProperty(window, 'visualViewport')
})

describe('trackVisualViewportHeight', () => {
    it('初始化写入高度与底部内缩，并在 resize 后更新', () => {
        const { viewport, resize } = installFakeViewport(800, 0)
        trackVisualViewportHeight()

        expect(document.documentElement.style.getPropertyValue(VISUAL_VIEWPORT_HEIGHT_VAR)).toBe('800px')
        expect(document.documentElement.style.getPropertyValue(VISUAL_VIEWPORT_BOTTOM_INSET_VAR)).toBe('0px')

        viewport.height = 400
        viewport.offsetTop = 0
        resize()
        expect(document.documentElement.style.getPropertyValue(VISUAL_VIEWPORT_HEIGHT_VAR)).toBe('400px')
        expect(document.documentElement.style.getPropertyValue(VISUAL_VIEWPORT_BOTTOM_INSET_VAR)).toBe(`${window.innerHeight - 400}px`)
    })

    it('偏移量计入底部内缩，且重复订阅不叠加', () => {
        const { viewport, resize } = installFakeViewport(700, 50)
        trackVisualViewportHeight()
        trackVisualViewportHeight()

        expect(document.documentElement.style.getPropertyValue(VISUAL_VIEWPORT_BOTTOM_INSET_VAR)).toBe(`${window.innerHeight - 750}px`)
        viewport.height = 0
        resize()
        // 高度为 0 时跳过，保留上一次有效值
        expect(document.documentElement.style.getPropertyValue(VISUAL_VIEWPORT_HEIGHT_VAR)).toBe('700px')
    })
})
