import { expect, test, type Page } from '@playwright/test'

/**
 * Card 表面钩子：`filled` 专属背景与旧钩子兼容性。
 *
 * 口径（见 docs/components/card.md §样式定制）：
 * 1. `--caomei-card-filled-bg` 未设置时回退 `--caomei-card-bg`（既有覆盖语义不变）；
 * 2. 设置后只影响 `filled`，不影响 `outlined` / `elevated`；
 * 3. 新钩子优先于旧钩子（同一元素同时设置时）。
 */

const ROOT = '#card-surface'

async function background(page: Page, selector: string): Promise<string> {
    return page.locator(selector).evaluate((element) => getComputedStyle(element).backgroundColor)
}

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.locator(ROOT).scrollIntoViewIfNeeded()
})

test('filled 专属钩子优先，旧钩子在未设置时仍生效', async ({ page }) => {
    expect(await background(page, '#card-filled-bg'), '仅覆盖旧钩子时应生效').toBe('rgb(1, 2, 3)')
    expect(await background(page, '#card-filled-hook'), '新钩子应优先于旧钩子').toBe('rgb(4, 5, 6)')
})

test('filled 专属钩子不影响 outlined', async ({ page }) => {
    const outlinedDefault = await background(page, '#card-outlined-default')
    expect(await background(page, '#card-outlined-hook'), 'outlined 不应消费 filled 钩子').toBe(outlinedDefault)
})
