import { expect, test, type Page } from '@playwright/test'

/**
 * 浮层层级真实浏览器回归（见 docs/design/governance/2026-12-12-phase64-m2-1-overlay-audit.md）。
 *
 * 断言面：
 * 1. 嵌套 Dialog：内层内容 / 遮罩高于外层内容，内层遮罩压暗外层；
 * 2. 外层 Dialog 内 Select / DropdownMenu / Tooltip 自动高于外层内容；
 * 3. Dialog 内 ConfirmDialog 自动高于外层；
 * 4. Drawer 内 Dialog 自动高于 Drawer；
 * 5. 并列 Dialog 按打开顺序分层，与模板声明顺序无关；
 * 6. 三层嵌套自动模态仍按打开顺序分层，应用级全局浮层（`--caomei-z-global`）保持在最内层之上。
 *
 * 只断言相对高低，不写死层号（层号随打开历史单调递增）。
 */

const ROOT = '#overlay-layers'

async function zIndex(page: Page, selector: string, index = 0): Promise<number> {
    return page.locator(selector).nth(index).evaluate((element) => Number(getComputedStyle(element).zIndex))
}

async function openOuter(page: Page): Promise<void> {
    await page.goto('/')
    await page.locator(ROOT).scrollIntoViewIfNeeded()
    await page.click('#overlay-outer-open')
    await expect(page.locator('.caomei-dialog__content').first()).toBeVisible()
}

test.describe('浮层自动层级', () => {
    test('嵌套 Dialog：内层高于外层且遮罩压暗外层', async ({ page }) => {
        await openOuter(page)
        const outerZ = await zIndex(page, '.caomei-dialog__content', 0)
        const outerOverlayZ = await zIndex(page, '.caomei-dialog__overlay', 0)

        await page.click('#overlay-inner-open')
        await expect(page.locator('.caomei-dialog__content')).toHaveCount(2)

        const innerZ = await zIndex(page, '.caomei-dialog__content', 1)
        const innerOverlayZ = await zIndex(page, '.caomei-dialog__overlay', 1)
        expect(innerZ, '内层内容应高于外层内容').toBeGreaterThan(outerZ)
        expect(innerOverlayZ, '内层遮罩应高于外层内容').toBeGreaterThan(outerZ)
        expect(innerOverlayZ, '遮罩应紧贴内容下方').toBe(innerZ - 1)
        expect(outerOverlayZ, '外层遮罩应低于外层内容').toBeLessThan(outerZ)
    })

    test('外层 Dialog 内 Select / Dropdown / Tooltip 自动高于外层', async ({ page }) => {
        await openOuter(page)
        const outerZ = await zIndex(page, '.caomei-dialog__content', 0)

        await page.locator('#overlay-select').click()
        await expect(page.locator('.caomei-select__content')).toBeVisible()
        const selectZ = await zIndex(page, '.caomei-select__content')
        expect(selectZ, 'Select 面板应高于外层内容').toBeGreaterThan(outerZ)
        await page.keyboard.press('Escape')
        await expect(page.locator('.caomei-select__content')).toBeHidden()

        await page.click('#overlay-dropdown-trigger')
        await expect(page.locator('.caomei-dropdown-menu__content')).toBeVisible()
        const dropdownZ = await zIndex(page, '.caomei-dropdown-menu__content')
        expect(dropdownZ, 'Dropdown 面板应高于外层内容').toBeGreaterThan(outerZ)
        await page.keyboard.press('Escape')
        await expect(page.locator('.caomei-dropdown-menu__content')).toBeHidden()

        await page.hover('#overlay-tooltip-trigger')
        await expect(page.locator('.caomei-tooltip__content')).toBeVisible()
        const tooltipZ = await zIndex(page, '.caomei-tooltip__content')
        expect(tooltipZ, 'Tooltip 应高于外层内容').toBeGreaterThan(outerZ)
    })

    test('Dialog 内 ConfirmDialog 自动高于外层', async ({ page }) => {
        await openOuter(page)
        const outerZ = await zIndex(page, '.caomei-dialog__content', 0)

        await page.click('#overlay-confirm-open')
        await expect(page.locator('.caomei-confirm-dialog__content')).toBeVisible()
        const confirmZ = await zIndex(page, '.caomei-confirm-dialog__content')
        const confirmOverlayZ = await zIndex(page, '.caomei-confirm-dialog__overlay')
        expect(confirmZ, '确认框内容应高于外层内容').toBeGreaterThan(outerZ)
        expect(confirmOverlayZ, '确认框遮罩应高于外层内容').toBeGreaterThan(outerZ)
        expect(confirmOverlayZ).toBe(confirmZ - 1)
    })

    test('并列 Dialog 按打开顺序分层，与模板声明顺序无关', async ({ page }) => {
        await page.goto('/')
        await page.locator('#overlay-siblings').scrollIntoViewIfNeeded()

        await page.click('#overlay-sibling-main-open')
        await expect(page.locator('.overlay-sibling-main')).toBeVisible()
        const mainZ = await zIndex(page, '.overlay-sibling-main')

        await page.click('#overlay-sibling-preview-open')
        await expect(page.locator('.overlay-sibling-preview')).toBeVisible()
        const previewZ = await zIndex(page, '.overlay-sibling-preview')
        const previewOverlayZ = await page.locator('.overlay-sibling-preview').evaluate((element) => {
            const overlay = element.parentElement?.querySelector('.caomei-dialog__overlay')
            return overlay ? Number(getComputedStyle(overlay).zIndex) : Number.NaN
        })

        expect(previewZ, '后打开的预览应高于先打开的主弹窗').toBeGreaterThan(mainZ)
        expect(previewOverlayZ, '预览遮罩应高于主弹窗内容').toBeGreaterThan(mainZ)
        expect(previewOverlayZ, '遮罩应紧贴内容下方').toBe(previewZ - 1)
    })

    test('三层嵌套自动模态与全局浮层档位', async ({ page }) => {
        await openOuter(page)
        await page.click('#overlay-inner-open')
        await expect(page.locator('.caomei-dialog__content')).toHaveCount(2)
        await page.click('#overlay-inner-content')
        await expect(page.locator('.caomei-dialog__content')).toHaveCount(3)

        const contentZ = await page.locator('.caomei-dialog__content').evaluateAll((elements) => elements.map((element) => Number(getComputedStyle(element).zIndex)))
        expect(contentZ[1], '第二层应高于第一层').toBeGreaterThan(contentZ[0])
        expect(contentZ[2], '第三层应高于第二层').toBeGreaterThan(contentZ[1])

        const floaterZ = await zIndex(page, '#overlay-global-floater')
        const globalToken = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--caomei-z-global').trim())
        expect(floaterZ, '全局浮层取 --caomei-z-global 档位').toBe(Number(globalToken))
        expect(floaterZ, '全局浮层应高于三层自动模态').toBeGreaterThan(contentZ[2])
    })

    test('Drawer 内 Dialog 自动高于 Drawer', async ({ page }) => {
        await page.goto('/')
        await page.locator(ROOT).scrollIntoViewIfNeeded()
        await page.click('#overlay-drawer-open')
        await expect(page.locator('.caomei-drawer__content')).toBeVisible()
        const drawerZ = await zIndex(page, '.caomei-drawer__content')

        await page.click('#overlay-drawer-dialog-open')
        await expect(page.locator('.caomei-dialog__content')).toBeVisible()
        const dialogZ = await zIndex(page, '.caomei-dialog__content')
        const dialogOverlayZ = await zIndex(page, '.caomei-dialog__overlay')
        expect(dialogZ, '抽屉内对话框应高于抽屉').toBeGreaterThan(drawerZ)
        expect(dialogOverlayZ, '对话框遮罩应高于抽屉').toBeGreaterThan(drawerZ)
    })
})
