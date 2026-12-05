import { expect, test } from '@playwright/test'

/**
 * 虚拟列表真实浏览器回归：10k 行窗口有界、滚动到底、键盘、视口 resize 与密度重设。
 *
 * 夹具见 `test/e2e/fixtures/app.vue` 的 `#virtual-list`；滚动元素是 Reka 的
 * `[data-reka-scroll-area-viewport]`，行高与 `item-height` 保持一致。
 */

const ROOT = '#virtual-list'
const FIELD = '#virtual-list-basic .caomei-virtual-list'
const VIEWPORT = '#virtual-list-basic [data-reka-scroll-area-viewport]'
const ROW = '.virtual-list-row'
const ITEM_COUNT = 10_000
const COMPACT_ROW_HEIGHT = 32
const TOUCH_ROW_HEIGHT = 48

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(ROOT)).toBeVisible()
    await page.locator(ROOT).scrollIntoViewIfNeeded()
    await expect(page.locator(VIEWPORT)).toBeVisible()
})

test('10k 行只渲染可视窗口附近的行', async ({ page }) => {
    const rendered = await page.locator(ROW).count()
    expect(rendered, '必须真实渲染出可视行').toBeGreaterThan(0)
    expect(rendered, 'DOM 行数不得随数据量线性增长').toBeLessThan(100)

    const scrollHeight = await page.locator(VIEWPORT).evaluate((element) => element.scrollHeight)
    expect(scrollHeight, '虚拟层高度应覆盖全部条目').toBeGreaterThanOrEqual(ITEM_COUNT * COMPACT_ROW_HEIGHT)

    const box = await page.locator(FIELD).boundingBox()
    expect(box?.height, '根高度应等于 height 属性').toBeCloseTo(288, 0)
})

test('滚动到底后末项可见，回到顶部后首项可见', async ({ page }) => {
    const viewport = page.locator(VIEWPORT)

    await viewport.evaluate((element) => {
        element.scrollTop = element.scrollHeight
    })
    await expect(page.locator(ROW).filter({ hasText: 'row-9999' })).toHaveCount(1)

    await viewport.evaluate((element) => {
        element.scrollTop = 0
    })
    await expect(page.locator(ROW).filter({ hasText: 'row-0' })).toHaveCount(1)
})

test('键盘可滚动视口（PageDown / End / Home）', async ({ page }) => {
    const viewport = page.locator(VIEWPORT)
    await viewport.focus()

    await page.keyboard.press('PageDown')
    await expect.poll(async () => viewport.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)

    await page.keyboard.press('End')
    await expect(page.locator(ROW).filter({ hasText: 'row-9999' })).toHaveCount(1)

    await page.keyboard.press('Home')
    await expect.poll(async () => viewport.evaluate((element) => element.scrollTop)).toBe(0)
})

test('视口 resize 后可视行数随之增加', async ({ page }) => {
    const viewport = page.locator(VIEWPORT)
    const rowsBefore = await page.locator(ROW).count()
    const heightBefore = await viewport.evaluate((element) => element.clientHeight)

    await page.locator('#virtual-list-resize').click()

    const heightAfter = await viewport.evaluate((element) => element.clientHeight)
    expect(heightAfter, '切换高度后视口应变高').toBeGreaterThan(heightBefore)

    await expect.poll(async () => page.locator(ROW).count()).toBeGreaterThan(rowsBefore)
})

test('密度切换换传行高后重新测量（总高度与行高同步）', async ({ page }) => {
    const viewport = page.locator(VIEWPORT)
    const rowsBefore = await page.locator(ROW).count()

    await page.locator('#virtual-list-density').click()

    await expect.poll(async () => page.locator(ROW).first().evaluate((element) => element.getBoundingClientRect().height))
        .toBeCloseTo(TOUCH_ROW_HEIGHT, 0)
    await expect.poll(async () => viewport.evaluate((element) => element.scrollHeight))
        .toBeGreaterThanOrEqual(ITEM_COUNT * TOUCH_ROW_HEIGHT)
    await expect.poll(async () => page.locator(ROW).count()).toBeLessThan(rowsBefore)
})
