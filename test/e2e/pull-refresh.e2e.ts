import { expect, test, type Page } from '@playwright/test'

/**
 * PullRefresh 触屏回归：顶部下拉触发、非顶部不触发、上滑交还原生滚动、刷新后回弹。
 * 使用浏览器原生 TouchEvent（Touch 构造器）派发，验证组件在真实布局下的 touch 分支。
 */

const SECTION = '#pull-refresh'
const HOST = '#pull-refresh-host'
const COUNT = '#pull-refresh-count'
const REFRESHING = '#pull-refresh-refreshing'

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(SECTION)).toBeVisible()
})

test('顶部下拉超过阈值触发 refresh，松手后回弹', async ({ page }) => {
    const host = page.locator(HOST)
    await host.scrollIntoViewIfNeeded()
    const box = await host.boundingBox()
    if (!box) {
        throw new Error('缺少 PullRefresh 几何信息')
    }

    await touchPull(page, box.x + box.width / 2, box.y + 40, 90)
    await expect(page.locator(COUNT)).toHaveText('1')

    // 规格：父级在 refresh 内把 refreshing 置回 false，指示区收回到 0
    await expect(page.locator(REFRESHING)).toHaveText('false')
    const indicator = await page.locator(`${HOST} .caomei-pull-refresh__indicator`).boundingBox()
    expect(indicator?.height ?? 0).toBeLessThanOrEqual(1)
})

test('不在顶部时下拉不触发刷新', async ({ page }) => {
    const host = page.locator(HOST)
    await host.scrollIntoViewIfNeeded()
    await host.evaluate((element) => {
        element.scrollTop = 120
    })
    const box = await host.boundingBox()
    if (!box) {
        throw new Error('缺少 PullRefresh 几何信息')
    }

    await touchPull(page, box.x + box.width / 2, box.y + 40, 90)
    await expect(page.locator(COUNT)).toHaveText('0')
})

test('上滑不触发刷新（交还原生滚动）', async ({ page }) => {
    const host = page.locator(HOST)
    await host.scrollIntoViewIfNeeded()
    const box = await host.boundingBox()
    if (!box) {
        throw new Error('缺少 PullRefresh 几何信息')
    }

    await touchPull(page, box.x + box.width / 2, box.y + 90, -60)
    await expect(page.locator(COUNT)).toHaveText('0')
    await expect
        .poll(async () => Number(await page.locator('#pull-refresh-scroll-top').textContent()))
        .toBeGreaterThan(0)
})

async function touchPull(page: Page, x: number, startY: number, deltaY: number): Promise<void> {
    const client = await page.context().newCDPSession(page)
    const steps = 4
    await client.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x, y: startY }],
    })
    for (let step = 1; step <= steps; step += 1) {
        await client.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ x, y: startY + (deltaY * step) / steps }],
        })
    }
    await client.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
    })
}

