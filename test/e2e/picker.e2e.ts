import { expect, test } from '@playwright/test'
import { WHEEL_SCROLL_IGNORE_MS } from '../../src/components/_shared/use-wheel-column'
import { touchDrag } from './helpers/touch'

/**
 * 滚轮选择器的真实浏览器回归（常驻）。
 *
 * 覆盖：单列 / 多列渲染、点击与方向键写回、`loop` 首尾回绕、滚动停止后吸附到最近项
 * （动量收敛）、`role="group"` / `listbox` 语义与列可访问名。
 *
 * 吸附断言的判别力：先把列滚到「两项之间」的偏移（行高 × 1.5），等吸附判定窗口过去后，
 * 模型必须给出四舍五入后的最近项——若落点判定失效（不吸附 / 取整错误），该断言会失败。
 */

const ROOT = '#panel-picker'
const COLUMNS = `${ROOT} .caomei-picker__column`
const VALUE_OUT = '#picker-value'

const ROW_HEIGHT = 36
/** 吸附判定窗口（140ms）+ 余量 */
const SETTLE_WAIT_MS = 500

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(ROOT)).toBeVisible()
})

test('渲染两列并带 group / listbox 语义与列名', async ({ page }) => {
    const group = page.locator(`${ROOT} .caomei-picker`)
    await expect(group).toHaveAttribute('role', 'group')
    await expect(group).toHaveAttribute('aria-label', '选择地区')

    const columns = page.locator(COLUMNS)
    await expect(columns).toHaveCount(2)
    await expect(columns.nth(0)).toHaveAttribute('role', 'listbox')
    await expect(columns.nth(0)).toHaveAttribute('aria-label', '省份')
    await expect(columns.nth(1)).toHaveAttribute('aria-label', '城市')
})

test('点击选项写回对应列，其余列保持', async ({ page }) => {
    await page.locator(COLUMNS).nth(1).locator('.caomei-picker__option').nth(1).click()
    await expect(page.locator(VALUE_OUT)).toHaveText('zj,nj')
})

test('默认自动行数（最大 3 个选项）为 3 行：列高 108px 且选中项居中', async ({ page }) => {
    const first = page.locator(COLUMNS).nth(0)
    const box = await first.boundingBox()
    if (!box) {
        throw new Error('Picker 列应可见')
    }
    expect(box.height, '默认列高 = 36px × 3 行').toBe(ROW_HEIGHT * 3)

    // 选择中间项：上下相邻项均应完整可见，且选中项与列中心对齐
    await first.locator('.caomei-picker__option').nth(1).click()
    await expect.poll(() => first.evaluate((element) => element.scrollTop)).toBe(ROW_HEIGHT)

    const metrics = await first.evaluate((element) => {
        const column = element.getBoundingClientRect()
        const selectedOption = element.querySelector<HTMLElement>('.caomei-picker__option[aria-selected="true"]')
        if (!selectedOption) {
            throw new Error('未找到选中项')
        }
        const selected = selectedOption.getBoundingClientRect()
        const visibleLabels = [...element.querySelectorAll<HTMLElement>('.caomei-picker__option')]
            .filter((option) => {
                const rect = option.getBoundingClientRect()
                return rect.bottom > column.top + 0.5 && rect.top < column.bottom - 0.5
            })
            .map((option) => option.textContent.trim())
        return {
            columnCenter: column.top + column.height / 2,
            selectedCenter: selected.top + selected.height / 2,
            visibleLabels,
        }
    })

    expect(Math.abs(metrics.selectedCenter - metrics.columnCenter), '选中项应位于列中心').toBeLessThanOrEqual(1)
    expect(metrics.visibleLabels).toEqual(['浙江', '江苏', '广东'])
})

test('未传 visibleCount 时按最大选项数自动扩展并封顶 7 行', async ({ page }) => {
    const column = page.locator('#picker-auto .caomei-picker__column')
    const box = await column.boundingBox()
    if (!box) {
        throw new Error('自动行数 Picker 列应可见')
    }
    expect(box.height, '8 个选项自动封顶 7 行').toBe(ROW_HEIGHT * 7)

    const metrics = await column.evaluate((element) => ({
        paddingTop: getComputedStyle(element).paddingTop,
        paddingBottom: getComputedStyle(element).paddingBottom,
        clientHeight: element.clientHeight,
        scrollHeight: element.scrollHeight,
    }))
    expect(Number.parseFloat(metrics.paddingTop), '上下各留 (7 - 1) / 2 = 3 行空白').toBe(ROW_HEIGHT * 3)
    expect(Number.parseFloat(metrics.paddingBottom), '上下留白对称').toBe(ROW_HEIGHT * 3)
    expect(metrics.clientHeight).toBe(ROW_HEIGHT * 7)
    expect(metrics.scrollHeight, '8 个选项 + 上下各 3 行留白').toBe((8 + 6) * ROW_HEIGHT)
})

test('minVisibleCount / maxVisibleCount 约束自动行数', async ({ page }) => {
    const column = page.locator('#picker-bounds .caomei-picker__column')
    const box = await column.boundingBox()
    if (!box) {
        throw new Error('限定下限 Picker 列应可见')
    }
    expect(box.height, '3 个选项受 minVisibleCount=5 抬高到 5 行').toBe(ROW_HEIGHT * 5)

    const paddingTop = await column.evaluate((element) => getComputedStyle(element).paddingTop)
    expect(Number.parseFloat(paddingTop), '5 行上下各留 2 行空白').toBe(ROW_HEIGHT * 2)
})

test('方向键逐项移动，loop 开启时首项上移回绕到末项', async ({ page }) => {
    const first = page.locator(COLUMNS).nth(0)
    await first.focus()

    await page.keyboard.press('ArrowDown')
    await expect(page.locator(VALUE_OUT)).toHaveText('js,hz')

    await page.keyboard.press('Home')
    await expect(page.locator(VALUE_OUT)).toHaveText('zj,hz')

    await page.keyboard.press('ArrowUp')
    await expect(page.locator(VALUE_OUT), 'loop 下首项上移回绕到末项').toHaveText('gd,hz')
})

test('滚动停止后吸附到最近项（动量收敛）', async ({ page }) => {
    const first = page.locator(COLUMNS).nth(0)

    // 越过挂载期的程序化对齐忽略窗口，避免原生滚动事件被忽略
    await page.waitForTimeout(WHEEL_SCROLL_IGNORE_MS + 50)

    // 滚到第 1 项与第 2 项之间：四舍五入后的最近项是第 2 项（下标 1）
    await first.evaluate((element, rowHeight) => {
        element.scrollTo({ top: rowHeight * 1.5 })
    }, ROW_HEIGHT)

    await page.waitForTimeout(SETTLE_WAIT_MS)
    await expect(page.locator(VALUE_OUT), '落点取最近项').toHaveText('js,hz')

    // 继续滚到接近末项：吸附到末项（下标 2）
    await first.evaluate((element, rowHeight) => {
        element.scrollTo({ top: rowHeight * 2 })
    }, ROW_HEIGHT)
    await page.waitForTimeout(SETTLE_WAIT_MS)
    await expect(page.locator(VALUE_OUT)).toHaveText('gd,hz')
})

test('选中项在列内以 aria-selected 暴露', async ({ page }) => {
    const first = page.locator(COLUMNS).nth(0)
    await first.focus()
    await page.keyboard.press('ArrowDown')

    await expect(first.locator('.caomei-picker__option').nth(1)).toHaveAttribute('aria-selected', 'true')
    await expect(first.locator('.caomei-picker__option').nth(0)).toHaveAttribute('aria-selected', 'false')
})

test('触屏拖动滚动列并在停止后吸附写回', async ({ page, context }, testInfo) => {
    test.skip(testInfo.project.use.hasTouch !== true, '触屏语义仅在移动 / 平板档验证')

    const first = page.locator(COLUMNS).nth(0)
    expect(
        await first.evaluate((element) => element.scrollHeight > element.clientHeight),
        '列内容须可滚动（触摸前置）',
    ).toBe(true)

    await touchDrag(page, context, first, -ROW_HEIGHT * 2)

    await expect.poll(
        () => first.evaluate((element) => element.scrollTop),
        { message: '触摸拖动应让列滚动' },
    ).toBeGreaterThan(ROW_HEIGHT / 2)

    // 吸附判定窗口结束后模型必须落在某个实际选项上，且不再是初始项
    await page.waitForTimeout(SETTLE_WAIT_MS)
    await expect(page.locator(VALUE_OUT)).not.toHaveText('zj,hz')
    await expect(first.locator('.caomei-picker__option[aria-selected="true"]')).toHaveCount(1)
})
