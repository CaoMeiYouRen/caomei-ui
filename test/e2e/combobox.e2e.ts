import { expect, test } from '@playwright/test'

/**
 * Combobox 常驻用例：输入筛选、键盘选择、清除、状态与焦点交接。
 *
 * 夹具见 `test/e2e/fixtures/app.vue` 的 `#combobox-form`（sm / md / lg 三档 + 后续控件）；
 * 面板经 portal 挂到 body，故断言用全局选择器而不是夹具段内的后代选择器。
 */

const FIELD = '#combobox-md .caomei-combobox'
const INPUT = `${FIELD} input`
const PANEL = '.caomei-combobox__content'
const OPTION = `${PANEL} [role="option"]`

async function openPanel(page: import('@playwright/test').Page): Promise<void> {
    await page.locator(INPUT).scrollIntoViewIfNeeded()
    await page.locator(INPUT).click()
    await expect(page.locator(PANEL)).toBeVisible()
}

test.describe('Combobox', () => {
    test('输入关键字只保留匹配选项', async ({ page }) => {
        await page.goto('/')
        await openPanel(page)
        const total = await page.locator(OPTION).count()
        expect(total, '夹具选项应全部渲染').toBeGreaterThan(1)

        await page.locator(INPUT).fill('浏览')
        await expect(page.locator(OPTION)).toHaveCount(1)
        await expect(page.locator(OPTION).first()).toContainText('按浏览量从高到低')
    })

    test('Enter 选中高亮项并回填显示文本', async ({ page }) => {
        await page.goto('/')
        await openPanel(page)
        await page.keyboard.press('Enter')

        await expect(page.locator(PANEL)).toHaveCount(0)
        await expect(page.locator(INPUT)).toHaveValue('按创建时间倒序排列')
        await expect(page.locator(FIELD)).toHaveAttribute('data-filled', 'true')
    })

    test('Esc 归还焦点，展开态 Tab 收起面板并离开字段', async ({ page }) => {
        await page.goto('/')
        await openPanel(page)
        await page.keyboard.press('Escape')
        await expect(page.locator(PANEL)).toHaveCount(0)
        await expect(page.locator(INPUT)).toBeFocused()

        await page.locator(INPUT).click()
        await expect(page.locator(PANEL)).toBeVisible()
        await page.keyboard.press('Tab')
        await expect(page.locator(INPUT)).not.toBeFocused()
        await expect(page.locator('#combobox-next')).toBeFocused()
        await expect(page.locator(PANEL)).toHaveCount(0)
        await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'false')
    })

    test('展开态键入后清除：输入为空、过滤复位为全量选项；关闭态清除不展开', async ({ page }) => {
        await page.goto('/')
        await openPanel(page)
        await page.locator(OPTION).nth(2).click()

        // 重新展开：输入被清空、面板回到全量选项，高亮仍在已选项
        await page.locator(INPUT).click()
        await expect(page.locator(INPUT)).toHaveValue('')
        await expect(page.locator(OPTION)).toHaveCount(6)
        await expect(page.locator('[data-highlighted]')).toHaveText('按浏览量从高到低')

        await page.locator(INPUT).fill('按浏览')
        await expect(page.locator(OPTION)).toHaveCount(1)
        await page.locator(`${FIELD} .caomei-combobox__clear`).click()

        await expect(page.locator(INPUT)).toHaveValue('')
        await expect(page.locator(OPTION)).toHaveCount(6)
        await expect(page.locator(FIELD)).not.toHaveAttribute('data-filled', 'true')

        // 关闭态清除：先把值选回来，收起面板后清除，不得重新展开
        await page.locator(OPTION).nth(1).click()
        await expect(page.locator(PANEL)).toHaveCount(0)
        await page.locator(`${FIELD} .caomei-combobox__clear`).click()
        await expect(page.locator(INPUT)).toHaveValue('')
        await expect(page.locator(PANEL)).toHaveCount(0)
    })

    test('三档尺寸高度递增，禁用态不可展开', async ({ page }) => {
        await page.goto('/')
        const heights = await page.evaluate(() => ['#combobox-sm', '#combobox-md', '#combobox-lg'].map(
            (id) => document.querySelector<HTMLElement>(`${id} .caomei-combobox`)?.getBoundingClientRect().height ?? 0,
        ))
        expect(heights[0]).toBeLessThan(heights[1])
        expect(heights[1]).toBeLessThan(heights[2])

        const disabled = page.locator('#combobox-disabled .caomei-combobox input')
        await expect(disabled).toBeDisabled()
        await disabled.click({ force: true }).catch(() => undefined)
        await expect(page.locator(PANEL)).toHaveCount(0)
    })
})
