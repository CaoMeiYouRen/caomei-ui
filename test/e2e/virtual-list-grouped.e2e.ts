import { expect, test } from '@playwright/test'

/**
 * 分组虚拟列表真实浏览器回归（1000 条 / 10 组）。
 *
 * 断言面：
 * 1. DOM 行数有界（< 100），总高度 = 10 × 36 + 1000 × 32；
 * 2. 粘性分组头：顶部不显示 / 滚过分组头后显示当前组 / 滚动到底显示末组；
 * 3. 键盘 End / Home、移动端 390 档无横向溢出；
 * 4. 滚动到底的端到端耗时 < 2s（性能预算，实测值记录在治理记录）。
 *
 * 夹具见 `test/e2e/fixtures/app.vue` 的 `#virtual-list-grouped`。
 */

const FIELD = '#virtual-list-grouped .caomei-virtual-list'
const VIEWPORT = '#virtual-list-grouped [data-reka-scroll-area-viewport]'
const ROW = '.virtual-grouped-row'
const HEADER = '.virtual-grouped-header'
const STICKY = '.caomei-virtual-list__sticky-header'
const ITEM_COUNT = 1000
const GROUP_COUNT = 10
const ROW_HEIGHT = 32
const HEADER_HEIGHT = 36
const TOTAL_HEIGHT = GROUP_COUNT * HEADER_HEIGHT + ITEM_COUNT * ROW_HEIGHT
const VIEW_HEIGHT = 288

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.locator('#virtual-list-grouped').scrollIntoViewIfNeeded()
    await expect(page.locator(VIEWPORT)).toBeVisible()
})

test('1000 条只渲染可视窗口附近的行，总高度包含分组头', async ({ page }) => {
    const rendered = await page.locator(ROW).count()
    expect(rendered, '必须真实渲染出可视行').toBeGreaterThan(0)
    expect(rendered, 'DOM 行数不得随数据量线性增长').toBeLessThan(100)

    const scrollHeight = await page.locator(VIEWPORT).evaluate((element) => element.scrollHeight)
    expect(scrollHeight, '虚拟层高度应覆盖分组头 + 全部条目').toBeGreaterThanOrEqual(TOTAL_HEIGHT)

    const box = await page.locator(FIELD).boundingBox()
    expect(box?.height, '根高度应等于 height 属性').toBeCloseTo(VIEW_HEIGHT, 0)
})

test('粘性分组头随滚动切换当前组', async ({ page }) => {
    const viewport = page.locator(VIEWPORT)
    const sticky = page.locator(STICKY)

    await expect(sticky, '顶部时真实分组头可见，不应出现浮层').toHaveCount(0)
    await expect(page.locator(HEADER).filter({ hasText: '分组 1' })).toHaveCount(1)

    await viewport.evaluate((element) => {
        element.scrollTop = 100
    })
    await expect(sticky).toHaveText('分组 1')

    // 第二组头起点 = 36 + 100 × 32 = 3236；滚过它后浮层切到分组 2
    await viewport.evaluate((element) => {
        element.scrollTop = 3245
    })
    await expect(sticky).toHaveText('分组 2')

    await viewport.evaluate((element) => {
        element.scrollTop = element.scrollHeight
    })
    await expect(sticky).toHaveText('分组 10')
})

test('滚动到底渲染末项，回到顶部渲染首项', async ({ page }) => {
    const viewport = page.locator(VIEWPORT)

    await viewport.evaluate((element) => {
        element.scrollTop = element.scrollHeight
    })
    await expect(page.locator(ROW).filter({ hasText: 'row-999' })).toHaveCount(1)

    await viewport.evaluate((element) => {
        element.scrollTop = 0
    })
    await expect(page.locator(ROW).filter({ hasText: 'row-0' })).toHaveCount(1)
})

test('键盘 End / Home 可滚动分组视口', async ({ page }) => {
    const viewport = page.locator(VIEWPORT)
    await viewport.focus()

    await page.keyboard.press('End')
    await expect(page.locator(ROW).filter({ hasText: 'row-999' })).toHaveCount(1)

    await page.keyboard.press('Home')
    await expect.poll(async () => viewport.evaluate((element) => element.scrollTop)).toBe(0)
    await expect(page.locator(ROW).filter({ hasText: 'row-0' })).toHaveCount(1)
})

test('滚动到底的端到端耗时低于 2s', async ({ page }) => {
    const viewport = page.locator(VIEWPORT)
    const started = Date.now()
    await viewport.evaluate((element) => {
        element.scrollTop = element.scrollHeight
    })
    await expect(page.locator(ROW).filter({ hasText: 'row-999' })).toHaveCount(1)
    const elapsed = Date.now() - started

    expect(elapsed, `滚动到底渲染末项耗时 ${elapsed}ms`).toBeLessThan(2000)
})

test.describe('移动端 390 档', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('无横向溢出且行数有界', async ({ page }) => {
        const rendered = await page.locator(ROW).count()
        expect(rendered).toBeGreaterThan(0)
        expect(rendered).toBeLessThan(100)

        const metrics = await page.locator(FIELD).evaluate((element) => ({
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
        }))
        expect(metrics.scrollWidth, '分组列表不应产生横向滚动').toBeLessThanOrEqual(metrics.clientWidth + 1)

        const viewport = page.locator(VIEWPORT)
        await viewport.evaluate((element) => {
            element.scrollTop = 3245
        })
        await expect(page.locator(STICKY)).toHaveText('分组 2')
    })
})
