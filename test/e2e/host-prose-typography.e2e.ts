import { expect, test } from '@playwright/test'

/**
 * 宿主正文排版下的组件内部文本回归（夹具见 `test/e2e/fixtures/app.vue` 的
 * `#host-prose-typography`，宿主规则见 `test/e2e/fixtures/alignment-host.css` 的 `.host-prose`）。
 *
 * 守护对象：宿主文档的 `p` / `h2` 排版（`.vp-doc p { line-height: 28px }`、
 * `.vp-doc h2 { padding-top: 24px; border-top: 1px; }`、Tailwind Typography 等）会**直接命中**
 * 组件内部的 `<p>` / `<h2>`——行高只按元素自身声明生效，不会因组件根节点更高特异性而让位。
 * 症状：Message / Alert 的图标浮到标题上方（标题行盒被拉高）、Result 标题上方多出分隔线与留白。
 *
 * 判别力前置：夹具内的 `.host-prose-control` 段落必须**确实**拿到 28px 行高，证明宿主规则
 * 在该作用域内生效；否则断言会在没有泄漏面时静默通过。
 */

const SECTION = '#host-prose-typography'

/** 度量一组「图标 + 标题 + 正文」的排版与几何。 */
function measureIconRow(element: Element) {
    const icon = element.querySelector('.caomei-message__icon')
    const title = element.querySelector('.caomei-message__title')
    const content = element.querySelector('.caomei-message__content')
    if (!icon || !title || !content) {
        return null
    }
    const iconRect = icon.getBoundingClientRect()
    const titleRect = title.getBoundingClientRect()
    const rowStyle = getComputedStyle(element)
    const titleStyle = getComputedStyle(title)
    const contentStyle = getComputedStyle(content)
    return {
        rootFontSize: Number.parseFloat(rowStyle.fontSize),
        titleFontSize: Number.parseFloat(titleStyle.fontSize),
        titleLineHeight: Number.parseFloat(titleStyle.lineHeight),
        contentFontSize: Number.parseFloat(contentStyle.fontSize),
        contentLineHeight: Number.parseFloat(contentStyle.lineHeight),
        iconHeight: iconRect.height,
        /** 图标中心与标题行盒中心的纵向偏差：同处一行时不超过半个图标高 */
        centerDelta: (iconRect.top + iconRect.height / 2) - (titleRect.top + titleRect.height / 2),
    }
}

test('宿主正文排版不会改变标题行高与字号，图标与标题同处一行', async ({ page }) => {
    await page.goto('/')
    const section = page.locator(SECTION)
    await expect(section).toBeVisible()

    const controlLineHeight = await section.locator('.host-prose-control').evaluate((element) => getComputedStyle(element).lineHeight)
    expect(controlLineHeight, '宿主规则应在夹具作用域内生效（判别力前置）').toBe('28px')

    for (const id of ['host-prose-message', 'host-prose-alert']) {
        const metrics = await section.locator(`#${id}`).evaluate(measureIconRow)
        expect(metrics, `${id} 应含图标、标题与正文`).not.toBeNull()
        if (!metrics) {
            throw new Error(`${id} 缺少图标 / 标题 / 正文节点`)
        }
        expect(metrics.titleFontSize, `${id} 标题字号应等于组件字号`).toBe(metrics.rootFontSize)
        expect(metrics.contentFontSize, `${id} 正文字号应等于组件字号`).toBe(metrics.rootFontSize)
        expect(metrics.titleLineHeight, `${id} 标题行高不得被宿主 28px 覆盖`).toBe(metrics.contentLineHeight)
        expect(metrics.titleLineHeight, `${id} 标题行高应等于组件行高`).toBeLessThan(28)
        expect(Math.abs(metrics.centerDelta), `${id} 图标应与标题同处一行（实测偏差 ${metrics.centerDelta}px）`).toBeLessThanOrEqual(metrics.iconHeight / 2)
    }
})

test('宿主标题排版不会给组件标题加分隔线与额外留白', async ({ page }) => {
    await page.goto('/')
    const section = page.locator(SECTION)

    const card = await section.locator('#host-prose-card').evaluate((element) => {
        const title = element.querySelector('.caomei-card__title')
        const subtitle = element.querySelector('.caomei-card__subtitle')
        if (!title || !subtitle) {
            return null
        }
        return {
            titleFontSize: Number.parseFloat(getComputedStyle(title).fontSize),
            titleLineHeight: Number.parseFloat(getComputedStyle(title).lineHeight),
            subtitleFontSize: Number.parseFloat(getComputedStyle(subtitle).fontSize),
            subtitleLineHeight: Number.parseFloat(getComputedStyle(subtitle).lineHeight),
            subtitleMargin: getComputedStyle(subtitle).marginTop,
        }
    })
    expect(card, '卡片应含标题与副标题').not.toBeNull()
    if (!card) {
        throw new Error('卡片缺少标题 / 副标题节点')
    }
    // 标题 / 副标题字号不同（lg / md），行高按同一倍数缩放：副标题不被宿主 28px 行高覆盖
    expect(card.subtitleLineHeight / card.subtitleFontSize, '卡片副标题行高应保持组件 1.4 倍行高').toBeCloseTo(1.4, 2)
    expect(card.titleLineHeight / card.titleFontSize, '卡片标题行高应保持组件 1.4 倍行高').toBeCloseTo(1.4, 2)
    expect(card.subtitleMargin, '卡片副标题不应继承宿主段落外边距').toBe('0px')

    const result = await section.locator('#host-prose-result').evaluate((element) => {
        const title = element.querySelector('.caomei-result__title')
        if (!title) {
            return null
        }
        const style = getComputedStyle(title)
        return {
            paddingTop: style.paddingTop,
            borderTopWidth: style.borderTopWidth,
            fontSize: style.fontSize,
            lineHeight: style.lineHeight,
            letterSpacing: style.letterSpacing,
        }
    })
    expect(result, '结果页应含标题').not.toBeNull()
    if (!result) {
        throw new Error('结果页缺少标题节点')
    }
    expect(result.paddingTop, '结果标题不应继承宿主 h2 的 padding-top').toBe('0px')
    expect(result.borderTopWidth, '结果标题不应继承宿主 h2 的分隔线').toBe('0px')
    expect(result.lineHeight, '结果标题行高应由组件声明').not.toBe('32px')
    expect(result.letterSpacing, '结果标题不应继承宿主 h2 的字距').toBe('normal')
    // 只断言未被宿主 h2 的 24px 放大（不写死 token 派生值，密度档位可能改变字号）
    expect(result.fontSize, '结果标题字号不应被宿主 h2 放大').not.toBe('24px')

    const pageHeader = await section.locator('#host-prose-page-header').evaluate((element) => {
        const title = element.querySelector('.caomei-page-header__title')
        if (!title) {
            return null
        }
        const style = getComputedStyle(title)
        return {
            tag: title.tagName,
            paddingTop: style.paddingTop,
            borderTopWidth: style.borderTopWidth,
            letterSpacing: style.letterSpacing,
            lineHeight: style.lineHeight,
        }
    })
    expect(pageHeader, '页面头应含标题').not.toBeNull()
    if (!pageHeader) {
        throw new Error('页面头缺少标题节点')
    }
    expect(pageHeader.tag, '页面头标题应按 heading-level 渲染为 h2').toBe('H2')
    expect(pageHeader.paddingTop, '页面头标题不应继承宿主 h2 的 padding-top').toBe('0px')
    expect(pageHeader.borderTopWidth, '页面头标题不应继承宿主 h2 的分隔线').toBe('0px')
    expect(pageHeader.letterSpacing, '页面头标题不应继承宿主 h2 的字距').toBe('normal')
    expect(pageHeader.lineHeight, '页面头标题行高应由组件声明').not.toBe('32px')
})
