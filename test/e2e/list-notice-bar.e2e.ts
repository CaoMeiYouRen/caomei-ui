import { expect, test } from '@playwright/test'

/**
 * List / NoticeBar 真实浏览器回归：列表三态、通告语气与关闭。
 *
 * 夹具见 `test/e2e/fixtures/app.vue` 的 `#list-notice-bar`。
 */

const ROOT = '#list-notice-bar'

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(ROOT)).toBeVisible()
    await page.locator(ROOT).scrollIntoViewIfNeeded()
})

test('List 渲染标题与条目、空态与加载态', async ({ page }) => {
    await expect(page.locator('#list-basic .caomei-list__header')).toHaveText('最近任务')
    await expect(page.locator('#list-basic .caomei-list__body')).toContainText('任务一')
    await expect(page.locator('#list-basic .caomei-list__body')).toContainText('任务二')

    await expect(page.locator('#list-empty .caomei-list__status--empty')).toHaveText('还没有任务')

    const loading = page.locator('#list-loading')
    await expect(loading).toHaveAttribute('aria-busy', 'true')
    await expect(loading.locator('.caomei-list__status')).toHaveAttribute('role', 'status')
    await expect(loading.locator('.caomei-progress-spinner')).toHaveCount(1)
})

test('NoticeBar 按语气渲染 role，并在关闭后隐藏', async ({ page }) => {
    await expect(page.locator('#notice-info')).toHaveAttribute('role', 'status')
    await expect(page.locator('#notice-warning')).toHaveAttribute('role', 'alert')
    await expect(page.locator('#notice-warning')).toContainText('磁盘空间不足')

    await expect(page.locator('#notice-closed')).toHaveText('0')
    await page.locator('#notice-warning .caomei-notice-bar__close').click()
    await expect(page.locator('#notice-closed')).toHaveText('1')
    await expect(page.locator('#notice-warning')).toHaveCount(0)
})

test('窄屏下列表与通告条不横向溢出', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto('/')
    await page.locator(ROOT).scrollIntoViewIfNeeded()

    for (const selector of ['#list-basic', '#notice-warning']) {
        const overflow = await page.locator(selector).evaluate((element) => element.scrollWidth - element.clientWidth)
        expect(overflow, `${selector} 不得横向溢出`).toBeLessThanOrEqual(1)
        const box = await page.locator(selector).boundingBox()
        expect((box?.x ?? 0) + (box?.width ?? 0), `${selector} 右缘不得越出视口`).toBeLessThanOrEqual(321)
    }
})
