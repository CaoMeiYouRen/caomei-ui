import { expect, test, type Page } from '@playwright/test'

/**
 * `ActionSheet` 高度档位（`size` / `height`）的真实浏览器回归。
 *
 * 断言面：
 * 1. 四档实际高度 = `min(90dvh, 档位值)`：`sm` 320 / `md` 420 / `lg` 560 / 自定义 `60vh`；
 * 2. 默认 `md`（420px）在桌面 / 平板 / 手机三档视口零回归；
 * 3. 面板贴底、落在视口内、无横向溢出；底部内边距保留安全区回退；
 * 4. `sm` 档内容溢出时正文可滚动、取消项常驻可点。
 *
 * 夹具见 `test/e2e/fixtures/app.vue` 的 `#action-sheet-tier`（四档入口共用同一条目表）。
 */

const TIER_HEIGHT = { sm: 320, md: 420, lg: 560 } as const

async function openTier(page: Page, tier: 'sm' | 'md' | 'lg' | 'custom'): Promise<void> {
    await page.goto('/')
    await page.locator(`#action-sheet-tier-${tier}`).scrollIntoViewIfNeeded()
    await page.click(`#action-sheet-tier-${tier}`)
    await expect(page.locator('.caomei-action-sheet')).toBeVisible()
}

async function panelMetrics(page: Page) {
    return page.locator('.caomei-action-sheet').evaluate((element) => {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        return {
            height: rect.height,
            top: rect.top,
            bottom: rect.bottom,
            width: rect.width,
            left: rect.left,
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            paddingBottom: Number.parseFloat(style.paddingBottom),
            scrollWidth: element.scrollWidth,
        }
    })
}

function expectedHeight(viewportHeight: number, tier: number): number {
    return Math.min(viewportHeight * 0.9, tier)
}

for (const viewport of [
    { name: '桌面 1280×800', width: 1280, height: 800 },
    { name: '平板 768×1024', width: 768, height: 1024 },
    { name: '手机 390×844', width: 390, height: 844 },
    { name: '手机 320×568', width: 320, height: 568 },
] as const) {
    test.describe(`高度档位 @ ${viewport.name}`, () => {
        test.use({ viewport: { width: viewport.width, height: viewport.height } })

        for (const tier of ['sm', 'md', 'lg'] as const) {
            test(`${tier} 档 = min(90dvh, ${TIER_HEIGHT[tier]}px)`, async ({ page }) => {
                await openTier(page, tier)
                const metrics = await panelMetrics(page)
                const expected = expectedHeight(viewport.height, TIER_HEIGHT[tier])

                expect(metrics.height, `${tier} 档高度`).toBeCloseTo(expected, 0)
                expect(metrics.bottom, '面板应贴住视口底部').toBeCloseTo(viewport.height, 0)
                expect(metrics.top, '面板应落在视口内').toBeGreaterThanOrEqual(-1)
                expect(metrics.scrollWidth, '面板不应产生横向溢出').toBeLessThanOrEqual(metrics.viewportWidth + 1)
                expect(metrics.paddingBottom, '底部内边距应保留安全区回退').toBeGreaterThanOrEqual(16)
            })
        }

        test('自定义 60vh = min(90dvh, 60vh)', async ({ page }) => {
            await openTier(page, 'custom')
            const metrics = await panelMetrics(page)
            const expected = Math.min(viewport.height * 0.9, viewport.height * 0.6)

            expect(metrics.height, '自定义高度').toBeCloseTo(expected, 0)
            expect(metrics.bottom, '面板应贴住视口底部').toBeCloseTo(viewport.height, 0)
        })
    })
}

test('默认 md 档在桌面视口为 420px（默认形态零回归）', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await page.click('#action-sheet-open')
    await expect(page.locator('.caomei-action-sheet')).toBeVisible()

    const metrics = await panelMetrics(page)
    expect(metrics.height, '默认 ActionSheet 高度应保持 420px').toBeCloseTo(420, 0)
    await expect(page.locator('.caomei-action-sheet')).toHaveClass(/caomei-drawer__content--md/)
})

test('sm 档内容溢出时正文可滚动且取消项常驻可点', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openTier(page, 'sm')

    const body = page.locator('.caomei-action-sheet .caomei-drawer__body')
    const metrics = await body.evaluate((element) => ({
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
        overflowY: getComputedStyle(element).overflowY,
    }))
    expect(['auto', 'scroll'], '正文需要纵向滚动降级通道').toContain(metrics.overflowY)
    expect(metrics.scrollHeight, 'sm 档条目应溢出').toBeGreaterThan(metrics.clientHeight)

    const cancel = page.locator('.caomei-action-sheet__cancel')
    await expect(cancel).toBeVisible()
    const cancelBox = await cancel.boundingBox()
    expect(cancelBox?.y ?? 0).toBeGreaterThan(0)
    expect((cancelBox?.y ?? 0) + (cancelBox?.height ?? 0), '取消项应落在视口内').toBeLessThanOrEqual(844 + 1)
    await cancel.click()
    await expect(page.locator('.caomei-action-sheet')).toBeHidden()
})
