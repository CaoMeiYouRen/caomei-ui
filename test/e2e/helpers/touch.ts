import type { BrowserContext, Locator, Page } from '@playwright/test'

/**
 * 用 CDP 触摸序列在目标元素上完成一次纵向拖动。
 *
 * `touchscreen.tap` 只产生点按、不产生滚动；触摸滚动 / 惯性类断言必须走
 * `Input.dispatchTouchEvent` 的 start → move → end 序列（移动端档位自带 `hasTouch`）。
 *
 * @param page 页面
 * @param context 浏览器上下文（用于建立 CDP 会话）
 * @param target 手势起点所在元素
 * @param deltaY 纵向位移（负数 = 手指向上，内容向下滚动）
 * @param steps 中途 move 采样数
 */
export async function touchDrag(
    page: Page,
    context: BrowserContext,
    target: Locator,
    deltaY: number,
    steps = 6,
): Promise<void> {
    const box = await target.boundingBox()
    if (!box) {
        throw new Error('触摸目标没有几何盒')
    }
    const x = Math.round(box.x + box.width / 2)
    const startY = Math.round(box.y + box.height / 2)
    const cdp = await context.newCDPSession(page)
    try {
        await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [{ x, y: startY }],
        })
        for (let index = 1; index <= steps; index += 1) {
            await cdp.send('Input.dispatchTouchEvent', {
                type: 'touchMove',
                touchPoints: [{ x, y: Math.round(startY + (deltaY * index) / steps) }],
            })
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    } finally {
        await cdp.detach()
    }
}
