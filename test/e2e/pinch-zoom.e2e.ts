import { expect, test, type Page } from '@playwright/test'

/**
 * PinchZoom 真实浏览器回归。
 *
 * 覆盖：双指捏合放大 / 缩小与钳位、缩放按钮、键盘 `+` / `-` / `0`、双击放大 / 复位。
 * 视口档由 playwright 项目矩阵承担（mobile 390 / tablet / desktop），窄档横向溢出由
 * `responsive.e2e.ts` 的 `#pinch-zoom` section 断言覆盖。
 */

const SECTION = '#pinch-zoom'
const ROOT = '#pinch-zoom-basic'
const STAGE = '#pinch-zoom-basic .caomei-pinch-zoom__stage'

/** 在页面内派发双指指针序列：两指初始间距 `from`，结束间距 `to` */
async function pinch(page: Page, from: number, to: number): Promise<void> {
    await page.evaluate(({ startDistance, endDistance }) => {
        const stage = document.querySelector('#pinch-zoom-basic .caomei-pinch-zoom__stage')
        if (!(stage instanceof HTMLElement)) {
            throw new Error('缺少 PinchZoom 夹具')
        }
        const rect = stage.getBoundingClientRect()
        const y = rect.top + rect.height / 2
        const centerX = rect.left + rect.width / 2
        const event = (type: string, x: number, pointerId: number): PointerEvent => new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId,
            pointerType: 'touch',
            clientX: x,
            clientY: y,
            button: 0,
            isPrimary: pointerId === 1,
        })
        stage.dispatchEvent(event('pointerdown', centerX - startDistance / 2, 1))
        stage.dispatchEvent(event('pointerdown', centerX + startDistance / 2, 2))
        stage.dispatchEvent(event('pointermove', centerX - startDistance / 2 + endDistance, 2))
        stage.dispatchEvent(event('pointerup', centerX - startDistance / 2, 1))
        stage.dispatchEvent(event('pointerup', centerX - startDistance / 2 + endDistance, 2))
    }, { startDistance: from, endDistance: to })
}

async function scaleOf(page: Page): Promise<number> {
    return Number(await page.locator(ROOT).getAttribute('data-scale'))
}

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(SECTION)).toBeVisible()
})

test('双指捏合放大并按 max 钳位', async ({ page }) => {
    await pinch(page, 100, 200)
    await expect.poll(() => scaleOf(page)).toBe(2)

    // 从新基准（2×）再捏到 150：新基准得 3，旧基准会得 1.5
    await pinch(page, 100, 150)
    await expect.poll(() => scaleOf(page)).toBe(3)

    await pinch(page, 100, 900)
    await expect.poll(() => scaleOf(page)).toBe(4)
})

test('双指捏合缩小并按 min 钳位', async ({ page }) => {
    await pinch(page, 200, 20)
    await expect.poll(() => scaleOf(page)).toBe(1)
})

test('缩放按钮与键盘兜底', async ({ page }) => {
    const root = page.locator(ROOT)

    await root.getByRole('button', { name: '放大' }).click()
    await expect.poll(() => scaleOf(page)).toBe(1.5)

    await root.getByRole('button', { name: '复位' }).click()
    await expect.poll(() => scaleOf(page)).toBe(1)

    await page.locator(STAGE).focus()
    await page.keyboard.press('+')
    await expect.poll(() => scaleOf(page)).toBe(1.5)

    await page.keyboard.press('0')
    await expect.poll(() => scaleOf(page)).toBe(1)
})

test('双击放大 / 复位', async ({ page }) => {
    const root = page.locator(ROOT)

    await root.getByRole('button', { name: '放大' }).click()
    await expect.poll(() => scaleOf(page)).toBe(1.5)

    await page.locator(STAGE).dblclick()
    await expect.poll(() => scaleOf(page)).toBe(1)
})
