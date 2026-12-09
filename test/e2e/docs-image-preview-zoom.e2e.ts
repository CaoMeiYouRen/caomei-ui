import { expect, test } from '@playwright/test'

/**
 * 文档站 Image 预览的常驻回归（跑在 `docs:build` 产物上，配置见 `playwright.gallery.config.ts`）。
 *
 * 守护对象：
 * 1. **预览图尺寸**——宿主常见的 `img { max-width: 100% }`（VitePress 基础样式、Tailwind Preflight）
 *    会让预览图在「按内容收缩」的容器里循环依赖、被压成 0×0（本次缺陷：文档站点击后只剩一个关闭按钮）。
 * 2. **缩放工具条**——缩放按钮 / 百分比读数 / 还原必须可用，且放大后再还原能回到初始比例。
 */

const PAGE = '/components/image'

async function openPreview(page: import('@playwright/test').Page) {
    await page.goto(PAGE, { waitUntil: 'domcontentloaded' })
    const trigger = page.locator('.vp-doc .caomei-image__preview-trigger').first()
    await expect(trigger, '图片页应渲染预览入口').toBeVisible()
    await trigger.click()
    const content = page.locator('.caomei-image__preview-content')
    await expect(content, '点击后应打开预览').toBeVisible()
    return content
}

test('预览图在文档站可见且有实际尺寸', async ({ page }) => {
    await openPreview(page)
    const box = await page.locator('.caomei-image__preview-img').boundingBox()
    expect(box, '预览图应渲染').not.toBeNull()
    if (!box) {
        throw new Error('预览图未渲染')
    }
    // 判别力：修复前为 0×0（父级收缩 + max-width: 100% 循环依赖）
    expect(box.width, `预览图宽度应大于 0（实测 ${box.width}）`).toBeGreaterThan(100)
    expect(box.height, `预览图高度应大于 0（实测 ${box.height}）`).toBeGreaterThan(100)
})

test('缩放工具条可放大、可还原', async ({ page }) => {
    await openPreview(page)
    const reset = page.locator('.caomei-image__preview-zoom-reset')
    const zoomIn = page.locator('.caomei-image__preview-zoom-button').last()
    const zoomOut = page.locator('.caomei-image__preview-zoom-button').first()
    const img = page.locator('.caomei-image__preview-img')

    await expect(reset).toHaveText('100%')
    const initial = await img.evaluate((element) => getComputedStyle(element).transform)

    await zoomIn.click()
    await expect(reset, '放大一次应变为 125%').toHaveText('125%')
    const zoomed = await img.evaluate((element) => getComputedStyle(element).transform)
    expect(zoomed, '放大后 transform 应变化').not.toBe(initial)

    await zoomOut.click()
    await expect(reset, '缩小一次应回到 100%').toHaveText('100%')

    await zoomIn.click()
    await reset.click()
    await expect(reset, '还原后应回到 100%').toHaveText('100%')
    expect(await img.evaluate((element) => getComputedStyle(element).transform), '还原后 transform 应回到初始值').toBe(initial)
})

test('点击图片外的空白区关闭预览', async ({ page }) => {
    await openPreview(page)
    // 舞台左上角（安全区内边距处）属于空白区；修复前舞台铺满视口后此处不再关闭
    await page.mouse.click(8, 8)
    await expect(page.locator('.caomei-image__preview-content'), '点击空白区后预览应关闭').toBeHidden()
})

test('当前示例图可放大到不小于 1:1 原始像素', async ({ page }) => {
    await openPreview(page)
    const img = page.locator('.caomei-image__preview-img')
    const natural = await img.evaluate((element) => (element as HTMLImageElement).naturalWidth)
    // 直接触发 DOM 点击直到按钮禁用：Playwright 的 click 会等待可用而超时
    await page.locator('.caomei-image__preview-zoom-button').last().evaluate((button) => {
        const target = button as HTMLButtonElement
        for (let index = 0; index < 400 && !target.disabled; index += 1) {
            target.click()
        }
    })
    // 达到上限后按钮应被禁用（否则循环可能中途退出，断言失去判别力）
    await expect(page.locator('.caomei-image__preview-zoom-button').last(), '放大到上限后按钮应禁用').toBeDisabled()
    const rendered = await img.evaluate((element) => element.getBoundingClientRect().width)
    expect(natural, '预览图应有原始宽度').toBeGreaterThan(0)
    expect(rendered, `放大到上限后渲染宽度应不小于原始像素（${rendered} vs ${natural}）`).toBeGreaterThanOrEqual(natural)
})

test('工具条按钮具备可访问名', async ({ page }) => {
    await openPreview(page)
    const toolbar = page.locator('.caomei-image__preview-toolbar')
    await expect(toolbar).toHaveAttribute('role', 'group')
    const labels = await page.locator('.caomei-image__preview-zoom-button').evaluateAll((buttons) =>
        buttons.map((button) => button.getAttribute('aria-label')),
    )
    expect(labels, '三个缩放按钮都应具备可访问名').toHaveLength(3)
    for (const label of labels) {
        expect(label, '可访问名不得为空').toBeTruthy()
    }
})
