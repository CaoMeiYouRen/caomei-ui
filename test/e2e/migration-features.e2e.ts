import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { expect, test, type Page } from '@playwright/test'

const require = createRequire(import.meta.url)
const AXE_SOURCE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')

interface AxeRunner {
    axe: {
        run: (context: string, options: { runOnly: string[] }) => Promise<{
            violations: { id: string, nodes: { target: string[], html: string }[] }[]
        }>
    }
}

const PAGE = '/migration-features.html'

async function openPage(page: Page): Promise<string[]> {
    const errors: string[] = []
    page.on('console', (message) => {
        if (message.type() === 'error') {
            errors.push(`console.error: ${message.text()}`)
        }
    })
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
    await page.goto(PAGE)
    return errors
}

test.describe('迁移能力验证：required / maximizable', () => {
    test('Select / AutoComplete required 输出 aria-required 并参与原生表单校验', async ({ page }) => {
        const errors = await openPage(page)
        const trigger = page.locator('#required-select')
        const input = page.locator('#required-auto-complete')
        await expect(trigger).toHaveAttribute('aria-required', 'true')
        await expect(input).toHaveAttribute('aria-required', 'true')

        const validity = await page.evaluate(() => {
            const form = document.querySelector('#required-form') as HTMLFormElement
            return {
                valid: form.checkValidity(),
                hiddenSelectRequired: document.querySelector('select[name="fruit"]')?.hasAttribute('required') ?? false,
                hiddenInputRequired: document.querySelector('input[name="tag"]')?.hasAttribute('required') ?? false,
            }
        })
        expect(validity).toEqual({ valid: false, hiddenSelectRequired: true, hiddenInputRequired: true })
        expect(errors).toEqual([])
    })

    test('Dialog maximizable 在桌面与窄屏下铺满视口，亮暗主题均生效', async ({ page }) => {
        for (const theme of ['light', 'dark'] as const) {
            const errors = await openPage(page)
            await page.evaluate((value) => {
                document.documentElement.classList.toggle('dark', value === 'dark')
                document.documentElement.dataset.theme = value
            }, theme)
            await page.locator('#open-detail-dialog').click()
            const dialog = page.locator('.caomei-dialog__content')
            await expect(dialog).toBeVisible()
            const maximize = page.locator('.caomei-dialog__maximize')
            await expect(maximize).toHaveAttribute('aria-label', '最大化')

            await maximize.click()
            await expect(dialog).toHaveClass(/caomei-dialog__content--maximized/)
            await expect(maximize).toHaveAttribute('aria-label', '还原')
            await expect(page.locator('#dialog-events')).toHaveText('1 / 0')

            const box = await dialog.boundingBox()
            const viewport = page.viewportSize()
            expect(box).not.toBeNull()
            expect(viewport).not.toBeNull()
            if (!box || !viewport) {
                throw new Error('未取得最大化面板几何')
            }
            expect(Math.abs(box.width - viewport.width)).toBeLessThanOrEqual(1)
            expect(Math.abs(box.height - viewport.height)).toBeLessThanOrEqual(1)
            expect(box.x).toBeGreaterThanOrEqual(-1)
            expect(box.y).toBeGreaterThanOrEqual(-1)
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
            expect(overflow, '最大化不得横向溢出').toBe(false)

            await maximize.click()
            await expect(dialog).not.toHaveClass(/caomei-dialog__content--maximized/)
            await expect(page.locator('#dialog-events')).toHaveText('1 / 1')

            await page.locator('#close-detail-dialog').click()
            await expect(dialog).toHaveCount(0)
            expect(errors).toEqual([])
        }
    })

    test('非模态 Dialog 在经典滚动条下最大化宽度匹配 clientWidth 且不横向溢出', async ({ page }) => {
        const errors = await openPage(page)
        await page.addStyleTag({
            content: 'html { overflow-y: scroll; } html::-webkit-scrollbar { width: 15px; } html::-webkit-scrollbar-thumb { background: #888; }',
        })
        await page.locator('#open-nonmodal-dialog').click()
        const dialog = page.locator('.caomei-dialog__content')
        await expect(dialog).toBeVisible()
        await page.locator('.caomei-dialog__maximize').click()
        await expect(dialog).toHaveClass(/caomei-dialog__content--maximized/)

        const metrics = await page.evaluate(() => ({
            innerWidth: window.innerWidth,
            clientWidth: document.documentElement.clientWidth,
            scrollWidth: document.documentElement.scrollWidth,
        }))
        const box = await dialog.boundingBox()
        expect(box).not.toBeNull()
        if (!box) {
            throw new Error('未取得非模态最大化面板几何')
        }
        expect(Math.abs(box.width - metrics.clientWidth)).toBeLessThanOrEqual(1)
        expect(box.x).toBeGreaterThanOrEqual(-1)
        expect(box.x + box.width).toBeLessThanOrEqual(metrics.clientWidth + 1)
        expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1)
        expect(errors).toEqual([])
    })

    test('打开态 axe 抽检（aria-allowed-attr / button-name）', async ({ page }) => {
        await openPage(page)
        await page.locator('#open-detail-dialog').click()
        await expect(page.locator('.caomei-dialog__content')).toBeVisible()
        await page.addScriptTag({ content: AXE_SOURCE })
        const violations = await page.evaluate(async () => {
            const { axe } = window as unknown as AxeRunner
            const result = await axe.run('.caomei-dialog__content', {
                runOnly: ['aria-allowed-attr', 'button-name'],
            })
            return result.violations
        })
        expect(violations).toEqual([])
    })
})
