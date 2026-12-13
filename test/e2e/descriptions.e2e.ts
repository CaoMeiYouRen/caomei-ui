import { expect, test } from '@playwright/test'

/**
 * Descriptions 的真实浏览器回归：320 / 768 / 1280 档列数、长内容不溢出、跨列边界与亮暗。
 *
 * 夹具见 `test/e2e/fixtures/app.vue` 的 `#descriptions`。
 */

const GRID = '#descriptions-grid'
const BORDERED = '#descriptions-bordered'

async function columnCount(page: import('@playwright/test').Page, width: number): Promise<number> {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await page.locator(GRID).scrollIntoViewIfNeeded()
    const template = await page.locator(GRID).evaluate((element) => getComputedStyle(element).gridTemplateColumns)
    return template.split(' ').filter(Boolean).length
}

test('320 / 768 / 1280 档列数按断点收敛', async ({ page }) => {
    expect(await columnCount(page, 1280)).toBe(3)
    expect(await columnCount(page, 768)).toBe(2)
    expect(await columnCount(page, 320)).toBe(1)
})

test('长内容与跨列条目不产生横向溢出', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/')
    const grid = page.locator(GRID)
    await grid.scrollIntoViewIfNeeded()

    const overflow = await grid.evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
    }))
    expect(overflow.scrollWidth, JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.clientWidth + 1)

    const longItem = grid.locator('.caomei-descriptions__value').nth(3)
    const itemOverflow = await longItem.evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
    }))
    expect(itemOverflow.scrollWidth, JSON.stringify(itemOverflow)).toBeLessThanOrEqual(itemOverflow.clientWidth + 1)

    // 跨 3 列的条目在窄屏按整行处理：宽度与容器一致
    const widths = await grid.evaluate((element) => {
        const item = element.querySelectorAll('.caomei-descriptions__item')[3] as HTMLElement
        return { item: item.getBoundingClientRect().width, grid: element.getBoundingClientRect().width }
    })
    expect(Math.abs(widths.item - widths.grid)).toBeLessThanOrEqual(1)
})

test('宽视口内的窄容器按 640px 阈值切换纵向，标签与内容不重叠', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    const grid = page.locator(GRID)
    await grid.scrollIntoViewIfNeeded()

    const measure = () => grid.evaluate((element) => [...element.querySelectorAll('.caomei-descriptions__item')].map((item) => {
        const label = item.querySelector('.caomei-descriptions__label')
        const value = item.querySelector('.caomei-descriptions__value')
        if (!label || !value) {
            return { direction: 'row', overlaps: false, stacked: true }
        }
        const labelBox = label.getBoundingClientRect()
        const valueBox = value.getBoundingClientRect()
        const direction = getComputedStyle(item).flexDirection
        return {
            direction,
            overlaps: labelBox.right > valueBox.left + 1 && labelBox.bottom > valueBox.top + 1,
            stacked: labelBox.bottom <= valueBox.top + 1,
        }
    }))

    for (const [width, expected] of [[700, 'row'], [640, 'column'], [320, 'column']] as const) {
        await grid.evaluate((element, nextWidth) => {
            element.style.width = `${nextWidth}px`
        }, width)
        const items = await measure()
        expect(items.every((item) => item.direction === expected), `${width}px 容器应为 ${expected} 布局`).toBe(true)
        expect(items.some((item) => item.overlaps), `${width}px 容器内标签与内容不得重叠`).toBe(false)
        if (expected === 'column') {
            expect(items.every((item) => item.stacked), `${width}px 容器内标签应在内容上方`).toBe(true)
        }
    }
})

test('bordered + vertical 形态输出边框与纵向布局', async ({ page }) => {
    await page.goto('/')
    const item = page.locator(`${BORDERED} .caomei-descriptions__item`).first()
    await item.scrollIntoViewIfNeeded()

    await expect(item).toHaveClass(/caomei-descriptions__item--bordered/)
    await expect(item).toHaveClass(/caomei-descriptions__item--vertical/)
    const border = await item.evaluate((element) => getComputedStyle(element).borderBottomWidth)
    expect(border).not.toBe('0px')
})

test('暗色主题下标签颜色随 token 切换', async ({ page }) => {
    await page.goto('/')
    const label = page.locator(`${GRID} .caomei-descriptions__label`).first()
    await label.scrollIntoViewIfNeeded()
    const light = await label.evaluate((element) => getComputedStyle(element).color)

    await page.evaluate(() => {
        document.documentElement.setAttribute('data-theme', 'dark')
    })
    const dark = await label.evaluate((element) => getComputedStyle(element).color)

    expect(dark).not.toBe(light)
})
