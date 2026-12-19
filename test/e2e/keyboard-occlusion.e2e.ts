import { expect, test, type Page } from '@playwright/test'

/**
 * 软键盘遮挡（模拟）：在页面脚本执行前注入假的 `visualViewport`，由组件自身的订阅写入
 * `--caomei-visual-viewport-*`，再触发 resize 模拟键盘弹出。真机（iOS Safari）验收仍在 Backlog §1.5。
 * 注：共享 tracker 由已挂载的 `CaomeiDrawer` 安装；夹具常驻底部抽屉，故变量在无 Drawer 页面不更新属预期。
 */

async function installFakeVisualViewport(page: Page): Promise<void> {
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
}

test.describe('软键盘遮挡（模拟 visual viewport）', () => {
    test('底部抽屉随 visual viewport 收缩上移，提交按钮不被遮挡', async ({ page }) => {
        await installFakeVisualViewport(page)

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

test.describe('软键盘遮挡（模拟）— 输入与面板边界', () => {
    test('模拟键盘收缩：visual viewport 变量更新，焦点输入保持激活且面板按布局视口定位', async ({ page }) => {
        await installFakeVisualViewport(page)

        await page.setViewportSize({ width: 390, height: 800 })
        await page.goto('/')

        const input = page.locator('#form .caomei-input input').first()
        await input.scrollIntoViewIfNeeded()
        await input.focus()
        await page.evaluate(() => {
            (window as unknown as { __shrinkKeyboard: (height: number) => void }).__shrinkKeyboard(400)
        })
        await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--caomei-visual-viewport-height').trim())).toBe('400px')
        expect(await input.evaluate((element) => document.activeElement === element)).toBe(true)

        // Select 面板不订阅 visualViewport：收缩前后按布局视口定位一致（边界取证，适配缺口登记 Backlog）
        await page.evaluate(() => {
            window.scrollTo(0, 0)
        })
        const trigger = page.locator('#panel-select .caomei-select__field').first()
        await trigger.click()
        const panel = page.locator('.caomei-select__content').first()
        await expect(panel).toBeVisible()
        const before = await panel.boundingBox()
        await page.evaluate(() => {
            (window as unknown as { __shrinkKeyboard: (height: number) => void }).__shrinkKeyboard(300)
        })
        await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--caomei-visual-viewport-height').trim())).toBe('300px')
        const after = await panel.boundingBox()
        expect(before).not.toBeNull()
        expect(after?.y).toBe(before?.y)
        expect(after?.height).toBe(before?.height)
        await page.keyboard.press('Escape')

        // DatePicker 面板（Reka Popover）同样按布局视口定位
        const dateTrigger = page.locator('#panel-date-picker .caomei-date-picker').first()
        await dateTrigger.click()
        const datePanel = page.locator('.caomei-date-picker__content').first()
        await expect(datePanel).toBeVisible()
        const dateBefore = await datePanel.boundingBox()
        await page.evaluate(() => {
            (window as unknown as { __shrinkKeyboard: (height: number) => void }).__shrinkKeyboard(250)
        })
        await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--caomei-visual-viewport-height').trim())).toBe('250px')
        const dateAfter = await datePanel.boundingBox()
        expect(dateBefore).not.toBeNull()
        expect(dateAfter?.y).toBe(dateBefore?.y)
        expect(dateAfter?.height).toBe(dateBefore?.height)
    })
})
