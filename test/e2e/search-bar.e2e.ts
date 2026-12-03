import { expect, test } from '@playwright/test'

/**
 * SearchBar 真实浏览器回归：输入、清除、取消、提交与空态。
 *
 * 夹具见 `test/e2e/fixtures/app.vue` 的 `#search-bar`。
 */

const ROOT = '#search-bar'
const BASIC = '#search-bar-basic'
const DISABLED = '#search-bar-disabled'
const INPUT = `${BASIC} input`
const VALUE = '#search-bar-value'
const SUBMITTED = '#search-bar-submitted'
const STATE = '#search-bar-state'
const CANCEL_COUNT = '#search-bar-cancel-count'

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(ROOT)).toBeVisible()
    await page.locator(ROOT).scrollIntoViewIfNeeded()
})

test('输入并回车提交，值写回且进入完成态', async ({ page }) => {
    await expect(page.locator(VALUE)).toHaveText('')
    await expect(page.locator(STATE)).toHaveText('idle')

    await page.locator(INPUT).fill('季度报告')
    await expect(page.locator(VALUE)).toHaveText('季度报告')

    await page.locator(INPUT).press('Enter')
    await expect(page.locator(SUBMITTED)).toHaveText('季度报告')
    await expect(page.locator(STATE)).toHaveText('done')
})

test('清除按钮清空输入并回到初始态', async ({ page }) => {
    await page.locator(INPUT).fill('季度报告')
    await page.locator(INPUT).press('Enter')
    await expect(page.locator(STATE)).toHaveText('done')

    await page.locator(`${BASIC} .caomei-input__clear`).click()
    await expect(page.locator(INPUT)).toHaveValue('')
    await expect(page.locator(VALUE)).toHaveText('')
    await expect(page.locator(SUBMITTED)).toHaveText('')
    await expect(page.locator(STATE)).toHaveText('idle')
    await expect(page.locator(`${BASIC} .caomei-input__clear`)).toHaveCount(0)
})

test('取消按钮清空输入并抛出 cancel', async ({ page }) => {
    await page.locator(INPUT).fill('季度报告')
    await expect(page.locator(CANCEL_COUNT)).toHaveText('0')

    await page.locator(`${BASIC} .caomei-search-bar__cancel`).click()
    await expect(page.locator(INPUT)).toHaveValue('')
    await expect(page.locator(VALUE)).toHaveText('')
    await expect(page.locator(CANCEL_COUNT)).toHaveText('1')
})

test('空态插槽在空输入时显示，输入后隐藏；空提交进入空态', async ({ page }) => {
    await expect(page.locator('#search-bar-empty')).toBeVisible()

    await page.locator(INPUT).fill('a')
    await expect(page.locator('#search-bar-empty')).toHaveCount(0)

    await page.locator(INPUT).fill('')
    await expect(page.locator('#search-bar-empty')).toBeVisible()
    await page.locator(INPUT).press('Enter')
    await expect(page.locator(STATE)).toHaveText('empty')
})

test('禁用时输入与取消均不可用', async ({ page }) => {
    await expect(page.locator(`${DISABLED} input`)).toBeDisabled()
    await expect(page.locator(`${DISABLED} .caomei-search-bar__cancel`)).toBeDisabled()
})

test('窄视口聚焦时输入滚入视口（键盘避让基础）', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 480 })
    await page.goto('/')
    await page.locator(ROOT).scrollIntoViewIfNeeded()
    await page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight)
    })
    await page.locator(INPUT).focus()

    const rect = await page.locator(INPUT).evaluate((element) => {
        const box = element.getBoundingClientRect()
        return { top: box.top, bottom: box.bottom }
    })
    expect(rect.top, '聚焦输入顶部应在视口内').toBeGreaterThanOrEqual(0)
    expect(rect.bottom, '聚焦输入底部应留出键盘上方可见区').toBeLessThanOrEqual(480)
})

test('320 档不横向溢出', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto('/')
    await page.locator(ROOT).scrollIntoViewIfNeeded()
    const overflow = await page.locator(ROOT).evaluate((element) => element.scrollWidth - element.clientWidth)
    expect(overflow, '搜索栏不得横向溢出').toBeLessThanOrEqual(1)
    const box = await page.locator(ROOT).boundingBox()
    expect((box?.x ?? 0) + (box?.width ?? 0), '搜索栏右缘不得越出视口').toBeLessThanOrEqual(321)
})
