import { expect, test } from '@playwright/test'

/**
 * 软键盘遮挡（模拟）：在页面脚本执行前注入假的 `visualViewport`，由组件自身的订阅写入
 * `--caomei-visual-viewport-*`，再触发 resize 模拟键盘弹出。真机（iOS Safari）验收仍在 Backlog §1.5。
 */
test.describe('软键盘遮挡（模拟 visual viewport）', () => {
    test('底部抽屉随 visual viewport 收缩上移，提交按钮不被遮挡', async ({ page }) => {
        await page.addInitScript(() => {
            const listeners = new Set<() => void>()
            const fake = {
                width: window.innerWidth,
                height: window.innerHeight,
                offsetTop: 0,
                addEventListener: (_type: string, handler: () => void): void => {
                    listeners.add(handler)
                },
                removeEventListener: (_type: string, handler: () => void): void => {
                    listeners.delete(handler)
                },
            }
            Object.defineProperty(window, 'visualViewport', { configurable: true, value: fake })
            Object.defineProperty(window, '__shrinkKeyboard', {
                configurable: true,
                value: (height: number): void => {
                    fake.height = height
                    listeners.forEach((handler) => {
                        handler()
                    })
                },
            })
        })

        await page.setViewportSize({ width: 390, height: 800 })
        await page.goto('/')

        await page.locator('#drawer-open-bottom').click()
        const drawer = page.locator('.caomei-drawer__content--bottom')
        await expect(drawer).toBeVisible()

        await page.evaluate(() => {
            (window as unknown as { __shrinkKeyboard: (height: number) => void }).__shrinkKeyboard(400)
        })

        const drawerBox = await drawer.boundingBox()
        const submitBox = await page.locator('#drawer-bottom-submit').boundingBox()
        if (!drawerBox || !submitBox) {
            throw new Error('抽屉或提交按钮不可见')
        }

        // 收缩后的可视区为 400px：抽屉底缘锚定在 400 附近，提交按钮完整落在其内
        expect(drawerBox.y + drawerBox.height).toBeGreaterThanOrEqual(396)
        expect(drawerBox.y + drawerBox.height).toBeLessThanOrEqual(401)
        expect(drawerBox.y).toBeGreaterThanOrEqual(0)
        expect(submitBox.y + submitBox.height).toBeLessThanOrEqual(401)
        expect(submitBox.y).toBeGreaterThanOrEqual(0)
    })
})
