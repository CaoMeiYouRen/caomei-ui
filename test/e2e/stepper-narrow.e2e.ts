import { expect, test } from '@playwright/test'

/**
 * Stepper 窄屏标题 / 描述（见 docs/design/governance/2026-12-05-phase55-registration.md 的 Stepper 窄屏条目）。
 *
 * 300px 内容宽下，标题与描述保持 ≥3em，不塌成单字列；页面不得横向溢出。
 * 未加 `min-width` 时标题会压到 1 个字宽（约 14px），该断言可判别回归。
 */
test.describe('Stepper 窄屏标题 / 描述', () => {
    test('300px 内容宽下标题与描述保持 ≥3em，不塌成单字列', async ({ page }) => {
        await page.goto('/')

        const titles = page.locator('#stepper-narrow .caomei-stepper__title')
        const descriptions = page.locator('#stepper-narrow .caomei-stepper__description')
        await expect(titles).toHaveCount(3)
        await expect(descriptions).toHaveCount(3)

        const data = await page.evaluate(() => {
            const read = (selector: string) =>
                [...document.querySelectorAll(selector)].map((element) => {
                    const style = getComputedStyle(element)
                    const rect = element.getBoundingClientRect()
                    return {
                        text: (element.textContent || '').trim(),
                        fontSize: Number.parseFloat(style.fontSize),
                        width: rect.width,
                        height: rect.height,
                        lineHeight: Number.parseFloat(style.lineHeight),
                    }
                })
            return {
                titles: read('#stepper-narrow .caomei-stepper__title'),
                descriptions: read('#stepper-narrow .caomei-stepper__description'),
                list: (() => {
                    const list = document.querySelector('#stepper-narrow .caomei-stepper__list')
                    return list ? { scrollWidth: list.scrollWidth, clientWidth: list.clientWidth } : null
                })(),
                host: (() => {
                    const host = document.querySelector('#stepper-narrow .fixture-step-narrow')
                    return host ? { scrollWidth: host.scrollWidth, clientWidth: host.clientWidth } : null
                })(),
                page: {
                    scrollWidth: document.documentElement.scrollWidth,
                    clientWidth: document.documentElement.clientWidth,
                },
            }
        })

        for (const item of data.titles) {
            expect(item.width, `${item.text} 标题宽度`).toBeGreaterThanOrEqual(item.fontSize * 3 - 0.5)
            expect(item.width / item.fontSize, `${item.text} 不应压到单字宽`).toBeGreaterThanOrEqual(2.9)
            expect(item.height / item.lineHeight, `${item.text} 标题行数`).toBeLessThanOrEqual(3)
        }
        for (const item of data.descriptions) {
            expect(item.width, `${item.text} 描述宽度`).toBeGreaterThanOrEqual(item.fontSize * 3 - 0.5)
        }
        const { list, host } = data
        expect(list, 'Stepper 列表应存在').not.toBeNull()
        expect(host, '窄屏宿主应存在').not.toBeNull()
        if (!list || !host) {
            throw new Error('Stepper 夹具缺少列表或宿主')
        }
        expect(list.scrollWidth, '3 步 / 300px 不应产生内部横向滚动').toBeLessThanOrEqual(list.clientWidth + 1)
        expect(host.scrollWidth, '窄屏宿主不应产生内部横向滚动').toBeLessThanOrEqual(host.clientWidth + 1)
        expect(data.page.scrollWidth, '页面不得横向溢出').toBeLessThanOrEqual(data.page.clientWidth + 1)
    })
})
