/**
 * 把 visual viewport 的可用高度与底部内缩写入根元素 CSS 变量。
 *
 * 软键盘弹出时布局视口（`dvh` / 100vh）不变、只有 visual viewport 收缩，底部固定面板会落到键盘后方。
 * - `--caomei-visual-viewport-height`：收缩后的可视高度；
 * - `--caomei-visual-viewport-bottom-inset`：布局视口底边到可视区底边的距离
 *   （`innerHeight - (height + offsetTop)`），面板用它抬到键盘之上。
 *
 * 监听器为 window 级单例、写入幂等；重复订阅会被忽略，卸载不撤销以避免后续实例丢失变量。
 */
export const VISUAL_VIEWPORT_HEIGHT_VAR = '--caomei-visual-viewport-height'
export const VISUAL_VIEWPORT_BOTTOM_INSET_VAR = '--caomei-visual-viewport-bottom-inset'

let installed = false
let cleanup: (() => void) | undefined

export function trackVisualViewportHeight(): void {
    if (installed || typeof window === 'undefined' || !window.visualViewport) {
        return
    }
    installed = true
    const viewport = window.visualViewport
    let lastHeight = -1
    let lastInset = -1

    const apply = (): void => {
        const height = Math.round(viewport.height)
        if (height <= 0) {
            return
        }
        const inset = Math.max(0, Math.round(window.innerHeight - (viewport.height + viewport.offsetTop)))
        if (height !== lastHeight) {
            lastHeight = height
            document.documentElement.style.setProperty(VISUAL_VIEWPORT_HEIGHT_VAR, `${height}px`)
        }
        if (inset !== lastInset) {
            lastInset = inset
            document.documentElement.style.setProperty(VISUAL_VIEWPORT_BOTTOM_INSET_VAR, `${inset}px`)
        }
    }

    apply()
    viewport.addEventListener('resize', apply)
    // offsetTop 变化（键盘平移 / 捏合平移）只经 scroll 送达，需一并重算底部内缩
    viewport.addEventListener('scroll', apply)
    cleanup = (): void => {
        viewport.removeEventListener('resize', apply)
        viewport.removeEventListener('scroll', apply)
    }
}

/** 测试 / HMR 重置订阅（生产路径不需要）。 */
export function resetVisualViewportTracking(): void {
    cleanup?.()
    cleanup = undefined
    installed = false
}
