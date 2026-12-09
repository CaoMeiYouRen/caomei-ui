import { expect, test } from '@playwright/test'

/**
 * 文档站正文排版对组件内部文本的渗透回归（跑在 `docs:build` 产物上，配置见
 * `playwright.gallery.config.ts`）。
 *
 * 为什么需要真实产物断言：`test/e2e/host-prose-typography.e2e.ts` 的 `.host-prose` 是**手工复刻**的
 * 宿主规则（`.vp-doc p` / `.vp-doc h2`），复刻值一旦与 VitePress 实际样式漂移，夹具不会失败。
 * 本规格直接在构建产物上取计算样式，守护「组件内部 `<p>` / `<h2>` 不被正文排版拉高行高、
 * 不被加上分隔线与字距」这一契约（本次缺陷即由此暴露：提示条图标浮到标题上方、Result 标题
 * 上方多出分隔线）。
 */

const CASES = [
    {
        page: '/components/alert',
        label: 'Alert 提示条',
        root: '.caomei-message',
        title: '.caomei-message__title',
        maxLineHeight: 24,
        resetPadding: false,
        sameAsRoot: true,
    },
    {
        page: '/components/message',
        label: 'Message 提示条',
        root: '.caomei-message',
        title: '.caomei-message__title',
        maxLineHeight: 24,
        resetPadding: false,
        sameAsRoot: true,
    },
    {
        page: '/components/result',
        label: 'Result 结果页',
        root: '.caomei-result',
        title: '.caomei-result__title',
        maxLineHeight: 32,
        resetPadding: true,
        sameAsRoot: false,
    },
    {
        page: '/components/page-header',
        label: 'PageHeader 页面头',
        root: '.caomei-page-header',
        title: '.caomei-page-header__title',
        maxLineHeight: 32,
        resetPadding: true,
        sameAsRoot: false,
    },
] as const

for (const entry of CASES) {
    test(`${entry.label} 标题不受文档站正文排版影响`, async ({ page }) => {
        await page.goto(entry.page, { waitUntil: 'domcontentloaded' })
        const title = page.locator(`.vp-doc ${entry.root} ${entry.title}`).first()
        await expect(title, `${entry.label} 应渲染标题`).toBeVisible()

        const metrics = await title.evaluate((element) => {
            const style = getComputedStyle(element)
            const row = element.closest('.caomei-message, .caomei-result, .caomei-page-header')
            return {
                inProse: element.closest('.vp-doc') !== null,
                lineHeight: Number.parseFloat(style.lineHeight),
                fontSize: Number.parseFloat(style.fontSize),
                paddingTop: style.paddingTop,
                borderTopWidth: style.borderTopWidth,
                letterSpacing: style.letterSpacing,
                rowFontSize: row ? Number.parseFloat(getComputedStyle(row).fontSize) : null,
            }
        })
        // 判别力前置：标题确实位于 `.vp-doc` 内，否则断言在无泄漏面时静默通过
        expect(metrics.inProse, `${entry.label} 标题应位于文档正文容器内（判别力前置）`).toBe(true)
        expect(metrics.lineHeight, `${entry.label} 标题行高不得被正文 p / h* 规则拉高`).toBeLessThanOrEqual(entry.maxLineHeight)
        expect(metrics.letterSpacing, `${entry.label} 标题字距应为组件声明值`).toBe('normal')
        if (entry.resetPadding) {
            expect(metrics.paddingTop, `${entry.label} 标题不应继承正文 h2 的 padding-top`).toBe('0px')
            expect(metrics.borderTopWidth, `${entry.label} 标题不应继承正文 h2 的分隔线`).toBe('0px')
        }
        if (entry.sameAsRoot && metrics.rowFontSize !== null) {
            expect(metrics.fontSize, `${entry.label} 标题字号应与组件字号一致`).toBe(metrics.rowFontSize)
        } else {
            expect(metrics.fontSize, `${entry.label} 标题字号不得被正文 h2 放大`).not.toBe(24)
        }
    })
}
