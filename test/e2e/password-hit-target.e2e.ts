import { expect, test } from '@playwright/test'
import { expectHitTargetGeometry, HIT_BOX } from './helpers/hit-target'

/**
 * Password 显隐按钮的命中区与方案 A 间距（见 docs/design/governance/2026-12-05-phase55-registration.md 的 Password 命中区条目）。
 *
 * clearable 时 clear 与 toggle 的中心距必须 ≥24，否则两个 24×24 命中区重叠。
 * 方案 A 通过 Password 专属类给 suffix 增加 8px 间距（4→12px），不改 Input 的全局 gap；
 * 用例另断言非 Password Input 的 gap 仍为 4px，防止局部改动外溢。
 */
test.describe('P1 Password 显隐按钮命中区', () => {
    test('clear 与 toggle 中心距 ≥24，且非 Password Input 的 gap 不变', async ({ page }) => {
        await page.goto('/')

        const toggleSelector = '#hit-password .caomei-password__toggle.caomei-hit-target'
        const count = await expectHitTargetGeometry(page, toggleSelector, 'Password 显隐按钮', 18)
        expect(count, 'Password 显隐按钮受检数不得低于 3').toBeGreaterThanOrEqual(3)

        const rows = await page.evaluate(() => {
            const center = (element: Element): [number, number] => {
                const rect = element.getBoundingClientRect()
                return [rect.left + rect.width / 2, rect.top + rect.height / 2]
            }
            return [...document.querySelectorAll('#hit-password .caomei-password')]
                .map((root) => {
                    const clear = root.querySelector('.caomei-input__clear')
                    const toggle = root.querySelector('.caomei-password__toggle')
                    if (!clear || !toggle) {
                        return null
                    }
                    const clearCenter = center(clear)
                    const toggleCenter = center(toggle)
                    const field = root.querySelector('.caomei-input')
                    const control = root.querySelector('.caomei-input__control')
                    const suffix = root.querySelector('.caomei-input__suffix')
                    const fieldCenterY = field ? center(field)[1] : Number.NaN
                    const controlCenterY = control ? center(control)[1] : Number.NaN
                    const sizeClass = field
                        ? [...field.classList].find((name) => name.startsWith('caomei-field--'))
                        : undefined
                    return {
                        size: sizeClass?.replace('caomei-field--', '') ?? null,
                        distance: Math.max(
                            Math.abs(clearCenter[0] - toggleCenter[0]),
                            Math.abs(clearCenter[1] - toggleCenter[1]),
                        ),
                        verticalCenterDelta: Math.abs(fieldCenterY - controlCenterY),
                        gap: field ? getComputedStyle(field).gap : null,
                        suffixMargin: suffix ? getComputedStyle(suffix).marginInlineStart : null,
                    }
                })
                .filter((row): row is NonNullable<typeof row> => row !== null)
        })

        expect(rows.length, 'clearable Password 实例数不得低于 3').toBeGreaterThanOrEqual(3)
        expect(rows.map((row) => row.size).sort(), '夹具应覆盖 sm / md / lg 三档').toEqual(['lg', 'md', 'sm'])
        for (const row of rows) {
            expect(
                row.distance,
                `clear 与 toggle 中心距 ${row.distance.toFixed(2)}px 应 ≥ ${HIT_BOX}px（方案 A 后目标 25.33px）`,
            ).toBeGreaterThanOrEqual(HIT_BOX)
            expect(row.verticalCenterDelta, '输入控件与字段外壳应垂直居中').toBeLessThan(1)
            expect(row.gap, 'Password 自身 gap 应保持 4px').toBe('4px')
            expect(row.suffixMargin, 'suffix 起始侧间距应为 8px').toBe('8px')
        }

        const inputGap = await page.locator('#hit-p2-input .caomei-input').evaluate((element) => getComputedStyle(element).gap)
        expect(inputGap, '非 Password Input 的 gap 应保持 4px（方案 A 只作用于 Password）').toBe('4px')
    })
})
