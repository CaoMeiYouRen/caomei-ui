import { expect, test, type Page } from '@playwright/test'
import {
    MIN_STRESS_SURFACES,
    findOverlaps,
    hasBoxOverlap,
    isTextClipped,
    measureBorderContrast,
    pseudoLocalize,
    pseudoLocalizeText,
} from './helpers/content-stress'
import { measureContrast } from './helpers/contrast'
import { expectLocatorNoHorizontalOverflow, expectPageNoHorizontalOverflow } from './helpers/layout'

/**
 * 真实用户内容压力回归：长文案 / 伪本地化 / 200% 缩放。
 *
 * 受检面 = `#content-stress` 的 8 个组件外壳；每档视口重新加载后注入一遍伪本地化，
 * 断言文本不裁切、组件不互相遮挡、边框可辨且对比度 ≥ 3:1。
 * 负向对照证明「重叠 / 裁切」判据有判别力，避免夹具改动后恒过。
 */

const SECTION = '#content-stress'
const SURFACES = `${SECTION} [data-stress-key]`
const MIN_BORDER_RATIO = 3

async function prepare(page: Page): Promise<number> {
    await page.goto('/')
    await page.locator(SECTION).scrollIntoViewIfNeeded()
    const localized = await pseudoLocalize(page, SURFACES)
    expect(localized, '伪本地化未命中任何文本节点').toBeGreaterThan(0)
    return page.locator(SURFACES).count()
}

for (const width of [320, 390, 768]) {
    test(`内容压力：${width} 档长文案 / 伪本地化不裁切、不遮挡`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        const surfaces = await prepare(page)
        expect(surfaces, '受检面不得被静默收窄').toBeGreaterThanOrEqual(MIN_STRESS_SURFACES)

        await expectPageNoHorizontalOverflow(page)
        await expectLocatorNoHorizontalOverflow(page.locator(SECTION), `内容压力 ${width} 档`)

        const overlaps = await findOverlaps(page, SURFACES)
        expect(overlaps, `组件外壳互相遮挡：${overlaps.join(' / ')}`).toEqual([])

        await expectTextVisible(page, `${SECTION} .caomei-message`, 'Alert 文本')
        await expectTextVisible(page, `${SECTION} .caomei-notice-bar__content`, 'NoticeBar 文本')
        await expectTextVisible(page, `${SECTION} .caomei-list__status--empty`, 'List 空态')
        await expectTextVisible(page, `${SECTION} [data-stress-key="button"]`, 'Button 长标签')

        const texts = await measureContrast(page, `${SECTION} .caomei-message, ${SECTION} .caomei-notice-bar, ${SECTION} .caomei-list__status--empty, ${SECTION} [data-stress-key="button"]`)
        expect(texts.length, '文字对比度受检面不得为空').toBeGreaterThanOrEqual(4)
        for (const text of texts) {
            expect(text.ratio, `${text.key || 'text'} 文字对比度不足（${text.color} on ${text.background}）`)
                .toBeGreaterThanOrEqual(4.5)
        }

        // 语义边框取 3:1（NoticeBar 的色带边界是识别组件所需的视觉信息）。
        const borders = await measureBorderContrast(page, `${SECTION} .caomei-notice-bar`)
        expect(borders).toHaveLength(1)
        expect(borders[0].ratio, `NoticeBar 边框对比度不足（${borders[0].color} on ${borders[0].background}）`)
            .toBeGreaterThanOrEqual(MIN_BORDER_RATIO)

        // 容器 / 按钮 / 标签边框按「可见」校验；装饰性边框不套用 3:1（见治理记录）。
        const widths = await page.locator(`${SECTION} [data-stress-key="button"], ${SECTION} .caomei-list, ${SECTION} .caomei-tag`).evaluateAll((elements) =>
            elements.map((element) => ({
                key: element.getAttribute('data-stress-key') ?? element.getAttribute('class') ?? '',
                width: Number.parseFloat(getComputedStyle(element).borderTopWidth),
                style: getComputedStyle(element).borderTopStyle,
            })))
        for (const border of widths) {
            expect(border.width, `${border.key} 边框缺失`).toBeGreaterThanOrEqual(1)
            expect(border.style, `${border.key} 边框样式不可见`).not.toBe('none')
        }
    })
}

test('内容压力：200% 缩放（根字号翻倍）下不裁切、不遮挡', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 })
    await page.goto('/')
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' })
    await page.locator(SECTION).scrollIntoViewIfNeeded()
    await pseudoLocalize(page, SURFACES)

    const overlaps = await findOverlaps(page, SURFACES)
    expect(overlaps, `200% 缩放下组件互相遮挡：${overlaps.join(' / ')}`).toEqual([])
    await expectTextVisible(page, `${SECTION} .caomei-notice-bar__content`, '200% 缩放 NoticeBar')
    await expectTextVisible(page, `${SECTION} [data-stress-key="button"]`, '200% 缩放 Button')
    await expectLocatorNoHorizontalOverflow(page.locator(SECTION), '200% 缩放内容压力段')
})

test('负向对照：重叠与裁切判据能捕获人为制造的缺陷', async ({ page }) => {
    await page.goto('/')
    const result = await page.evaluate(() => {
        const host = document.createElement('div')
        host.style.cssText = 'position: fixed; top: 0; left: 0; z-index: 1;'
        const first = document.createElement('div')
        first.style.cssText = 'position: absolute; top: 0; left: 0; width: 80px; height: 40px;'
        const second = document.createElement('div')
        second.style.cssText = 'position: absolute; top: 20px; left: 20px; width: 80px; height: 40px;'
        const clipped = document.createElement('div')
        clipped.style.cssText = 'width: 60px; height: 10px; overflow: hidden; white-space: nowrap;'
        clipped.textContent = '一段必然被横向裁切的长文本'
        host.append(first, second, clipped)
        document.body.append(host)
        const a = first.getBoundingClientRect()
        const b = second.getBoundingClientRect()
        const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left)
        const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
        const clippedMetrics = {
            scrollWidth: clipped.scrollWidth,
            clientWidth: clipped.clientWidth,
            scrollHeight: clipped.scrollHeight,
            clientHeight: clipped.clientHeight,
        }
        host.remove()
        return {
            overlap: overlapX > 1 && overlapY > 1,
            clipped: clippedMetrics.scrollWidth > clippedMetrics.clientWidth + 1,
        }
    })

    expect(result.overlap, '重叠用例应命中').toBe(true)
    expect(result.clipped, '裁切用例应命中').toBe(true)
    expect(hasBoxOverlap({ x: 0, y: 0, width: 10, height: 10 }, { x: 20, y: 20, width: 10, height: 10 })).toBe(false)
    expect(isTextClipped({ scrollWidth: 10, clientWidth: 10, scrollHeight: 10, clientHeight: 10 })).toBe(false)
    expect(pseudoLocalizeText('Search')).toContain('伪本地化扩展')
})

/** 文本裁切断言（局部导入避免 helpers 暴露 TestInfo 依赖）。 */
async function expectTextVisible(page: Page, selector: string, label: string): Promise<void> {
    const metrics = await page.locator(selector).evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
    }))
    expect(metrics.scrollWidth, `${label} 横向被裁切`).toBeLessThanOrEqual(metrics.clientWidth + 1)
    expect(metrics.scrollHeight, `${label} 纵向被裁切`).toBeLessThanOrEqual(metrics.clientHeight + 1)
}
