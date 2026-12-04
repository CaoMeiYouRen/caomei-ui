import { expect, test } from '@playwright/test'

/**
 * Button 单行内容行高（见 docs/design/governance/2026-12-05-phase55-registration.md 的 Button 行高条目）。
 *
 * 根 `line-height: 1` 只服务图标 / 角标对齐；文本层默认 `1.25`（`--caomei-button-content-line-height`），
 * 使 12 / 14 / 16px 字号的 `scrollHeight === clientHeight`，不再出现 1px 纵向裁字。
 * 同时锁定单行截断（ellipsis）与 wrap 变体（overflow: visible）不被行高修复带走。
 */
test.describe('Button 单行内容行高', () => {
    test('12 / 14 / 16px 内容层行高 1.25 且无纵向裁切', async ({ page }) => {
        await page.goto('/')

        const contents = page.locator('#density-inside .caomei-button__content')
        await expect(contents).toHaveCount(3)

        const rows = await contents.evaluateAll((elements) =>
            elements.map((element) => {
                const style = getComputedStyle(element)
                const rect = element.getBoundingClientRect()
                const button = element.closest('.caomei-button')
                const buttonRect = button?.getBoundingClientRect()
                const contentCenter = rect.top + rect.height / 2
                const buttonCenter = buttonRect ? buttonRect.top + buttonRect.height / 2 : Number.NaN
                return {
                    text: (element.textContent || '').trim(),
                    fontSize: Number.parseFloat(style.fontSize),
                    lineHeight: Number.parseFloat(style.lineHeight),
                    height: rect.height,
                    scrollHeight: element.scrollHeight,
                    clientHeight: element.clientHeight,
                    overflow: style.overflow,
                    buttonHeight: buttonRect?.height ?? Number.NaN,
                    centerDelta: Math.abs(contentCenter - buttonCenter),
                }
            }),
        )

        const expectedHeights = [28, 36, 44]
        for (const [index, expectedFontSize] of [12, 14, 16].entries()) {
            const row = rows[index]
            expect(row.fontSize, `${row.text} 字号`).toBe(expectedFontSize)
            expect(row.lineHeight, `${row.text} 行高`).toBeCloseTo(expectedFontSize * 1.25, 1)
            expect(row.overflow, `${row.text} 截断前提`).toBe('hidden')
            expect(row.scrollHeight, `${row.text} 不得有纵向溢出`).toBe(row.clientHeight)
            expect(row.buttonHeight, `${row.text} 按钮高度不变`).toBe(expectedHeights[index])
            expect(row.centerDelta, `${row.text} 文本应与按钮垂直居中`).toBeLessThanOrEqual(0.5)
        }
    })

    test('单行仍为 ellipsis，wrap 变体保持 1.25 且可见溢出', async ({ page }) => {
        await page.goto('/')

        const single = await page.locator('#density-inside .caomei-button__content').first().evaluate((element) => {
            const style = getComputedStyle(element)
            return { whiteSpace: style.whiteSpace, textOverflow: style.textOverflow }
        })
        expect(single.whiteSpace, '单行按钮保持 nowrap').toBe('nowrap')
        expect(single.textOverflow, '单行按钮保持 ellipsis').toBe('ellipsis')

        const wrap = await page.locator('#content-stress [data-stress-key="button"] .caomei-button__content').evaluate((element) => {
            const style = getComputedStyle(element)
            return {
                fontSize: Number.parseFloat(style.fontSize),
                lineHeight: Number.parseFloat(style.lineHeight),
                overflow: style.overflow,
                whiteSpace: style.whiteSpace,
            }
        })
        expect(wrap.whiteSpace, 'wrap 变体应折行').toBe('normal')
        expect(wrap.overflow, 'wrap 变体应可见溢出').toBe('visible')
        expect(wrap.lineHeight, 'wrap 变体保持 1.25').toBeCloseTo(wrap.fontSize * 1.25, 1)
    })
})
