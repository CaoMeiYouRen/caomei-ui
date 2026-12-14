import { expect, test } from '@playwright/test'
import { expectHitTargetGeometry } from './helpers/hit-target'

/**
 * Rating（常驻，三视口矩阵）：点击 / 键盘 / 只读 / 半星。
 *
 * 半星用真实坐标点击：第 4 颗星的左 1/4 处应落到 3.5（左半切片），整星点位落到 4。
 * 只读态只断言「不可交互」：step 全部 disabled 且点击不改变选中项。
 */
test.describe('Rating', () => {
    test('点击与键盘改值', async ({ page }) => {
        await page.goto('/')
        const rating = page.locator('#rating-interactive .caomei-rating')
        await expect(rating).toBeVisible()

        await rating.locator('.caomei-rating__step').nth(2).click()
        await expect(page.locator('#rating-value')).toHaveText('3')

        // 键盘：当前选中项获得焦点后按右方向键前进一格
        const checked = rating.locator('[role="radio"][aria-checked="true"]')
        await checked.focus()
        // 按住一小段时间再松开：primitive 在 focus 的宏任务里补 click，瞬发按键会错过该窗口
        await page.keyboard.down('ArrowRight')
        await page.waitForTimeout(80)
        await page.keyboard.up('ArrowRight')
        // 只前进一格（不因按住而产生重复步进）
        await expect(page.locator('#rating-value')).toHaveText('4')
        await expect(rating.locator('[role="radio"][aria-label="4"]')).toHaveAttribute('aria-checked', 'true')
    })

    test('默认整星命中区 ≥24×24 且视觉盒保持图标尺寸', async ({ page }) => {
        await page.goto('/')

        const cases = [
            { key: 'sm', label: 'sm', iconSize: 14, selector: '#rating-sizes > .caomei-rating--sm' },
            { key: 'md', label: 'md', iconSize: 16, selector: '#rating-sizes > .caomei-rating--md' },
            { key: 'lg', label: 'lg', iconSize: 24, selector: '#rating-sizes > .caomei-rating--lg' },
            { key: 'touch-sm', label: 'touch sm', iconSize: 16, selector: '#rating-sizes [data-density="touch"] .caomei-rating--sm' },
            { key: 'touch-md', label: 'touch md', iconSize: 18, selector: '#rating-sizes [data-density="touch"] .caomei-rating--md' },
            { key: 'touch-lg', label: 'touch lg', iconSize: 27, selector: '#rating-sizes [data-density="touch"] .caomei-rating--lg' },
        ] as const

        for (const { key, label, iconSize, selector } of cases) {
            const count = await expectHitTargetGeometry(
                page,
                `${selector} .caomei-rating__step.caomei-hit-target`,
                `Rating ${label} 整星`,
                iconSize,
            )
            expect(count, `Rating ${key} 应受检 5 个整星目标`).toBe(5)
        }
    })

    test('只读态不可交互', async ({ page }) => {
        await page.goto('/')
        const rating = page.locator('#rating-readonly .caomei-rating')
        await expect(rating).toHaveAttribute('aria-readonly', 'true')

        const radios = rating.locator('[role="radio"]')
        const count = await radios.count()
        for (let index = 0; index < count; index++) {
            await expect(radios.nth(index)).toBeDisabled()
            await expect(radios.nth(index)).toHaveAttribute('tabindex', '-1')
        }

        // 当前选中项保持 3；强制点击与方向键都不改变选中项
        const selected = rating.locator('[role="radio"][aria-label="3"]')
        await expect(selected).toHaveAttribute('aria-checked', 'true')
        await rating.locator('.caomei-rating__step').first().click({ force: true })
        await page.keyboard.press('ArrowLeft')
        await expect(selected).toHaveAttribute('aria-checked', 'true')
    })

    test('半星：左半选 3.5，整星点位选 4', async ({ page }) => {
        await page.goto('/')
        const rating = page.locator('#rating-half .caomei-rating')
        await expect(rating).toBeVisible()
        // 整星间距反推只作用于 step=1；半星保持既有 --caomei-space-1（md 为 4px）
        expect(await rating.evaluate((element) => getComputedStyle(element).gap)).toBe('4px')

        const fourth = rating.locator('.caomei-rating__item').nth(3)
        await fourth.scrollIntoViewIfNeeded()
        const box = await fourth.boundingBox()
        expect(box).not.toBeNull()
        if (!box) {
            return
        }

        // 左半切片（x = 25% 处）
        await page.mouse.click(box.x + box.width * 0.25, box.y + box.height / 2)
        await expect(page.locator('#rating-half-value')).toHaveText('3.5')

        // 半星着色只占一格、宽度 50%
        const painted = rating.locator('.caomei-rating__step[data-painted]')
        await expect(painted).toHaveCount(4)
        const lastPainted = painted.last()
        await expect(lastPainted).toHaveAttribute('aria-label', '3.5')
        const width = await lastPainted.evaluate((element) => getComputedStyle(element).width)
        expect(Number.parseFloat(width)).toBeCloseTo(box.width / 2, 0)

        // 整星点位（同一颗星的右半）
        await page.mouse.click(box.x + box.width * 0.75, box.y + box.height / 2)
        await expect(page.locator('#rating-half-value')).toHaveText('4')
    })
})
