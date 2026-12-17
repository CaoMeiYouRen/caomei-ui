import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'

/**
 * 组件画廊浏览器回归（见 docs/design/governance/2026-09-28-m4-test-regression.md）。
 *
 * 把组件画廊 V 阶段的断言清单沉淀为常驻用例（依据见
 * `docs/design/governance/2026-09-22-m2-5-component-gallery.md` §4）：
 * 1. 登记项全部真实渲染（stage 非空）且非浮层组件的根类名存在；
 * 2. 四档视口无横向溢出、网格列数符合；
 * 3. 卡片链接 locale 前缀正确且 HTTP 200；
 * 4. Dialog / Popconfirm 卡开启后浮层面板出现且 Portal 到卡片之外（body）。
 *
 * 事实源为登记表（`showcase-registry.json`）——期望卡片数 / 根类名 / 分组标题均由其派生，
 * 避免在用例里另立清单。断言的是 `docs:build` 产物（配置见 `playwright.gallery.config.ts`）。
 */

interface RegistryEntry {
    name: string
    group: { zh: string, en: string }
    example: string
    description: { zh: string, en: string }
}

const entries = JSON.parse(
    readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../docs/.vitepress/showcase-registry.json'), 'utf8'),
) as RegistryEntry[]

const LOCALES = {
    zh: { page: '/components/showcase', prefix: '', triggerLabel: '打开对话框', popconfirmTrigger: '删除项目' },
    en: { page: '/en-US/components/showcase', prefix: '/en-US', triggerLabel: 'Open dialog', popconfirmTrigger: 'Delete project' },
} as const

/** 四档视口的期望网格列数（V 阶段实测：960px 起侧栏展开，2 列需 ≥576px 内容宽） */
const VIEWPORTS = [
    { width: 1440, height: 1000, columns: 2 },
    { width: 1024, height: 800, columns: 2 },
    { width: 768, height: 1000, columns: 2 },
    { width: 375, height: 812, columns: 1 },
] as const

const CARD = '.caomei-showcase__card'
const STAGE = '.caomei-showcase__stage'
const GRID = '.caomei-showcase__grid'
const CARD_LINK = '.caomei-showcase__name'
const PREVIEW = '.caomei-showcase__preview'
const GROUP_TITLE = '.caomei-showcase__group-title'
const DIALOG_CONTENT = '.caomei-dialog__content'
const POPCONFIRM_CONTENT = '.caomei-popconfirm'

/**
 * 未开启时 stage 内渲染的是触发按钮（非自身根类），由各自的开启态交互用例覆盖：
 * Dialog 面板与 Popconfirm 确认面板都经 portal 挂载，关闭态不进入卡片 DOM。
 */
const NON_ROOT_IN_STAGE = new Set(['Dialog', 'Popconfirm'])

/**
 * 视觉上不含文本的组件（输入型 / 画布型）：`toBeEmpty` 只判文本，输入框与画布不产生文本，
 * 这类组件改为断言「关键控件存在」，与根类名断言共同证明真实渲染。
 */
const TEXTLESS_STAGE: Record<string, string> = {
    // 输入型组件：stage 无文本，以关键控件是否存在证明真实渲染
    Combobox: '.caomei-combobox input[role="combobox"]',
    // 画布型组件：内核就绪后只渲染 canvas，无文本节点
    Chart: '.caomei-chart__canvas canvas',
}

function toKebabCase(name: string): string {
    return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

/** 登记表的分组顺序（去重，保持登记顺序） */
const EXPECTED_GROUPS = {
    zh: [...new Set(entries.map((entry) => entry.group.zh))],
    en: [...new Set(entries.map((entry) => entry.group.en))],
} as const

async function openGallery(page: import('@playwright/test').Page, path: string): Promise<void> {
    await page.goto(path, { waitUntil: 'domcontentloaded' })
    await expect(page.locator(CARD)).toHaveCount(entries.length)
    // 等待异步组件挂载完成：所有 stage 均有子节点
    await expect
        .poll(async () => page.locator(`${STAGE}:empty`).count(), { message: '所有卡片 stage 应渲染出内容' })
        .toBe(0)
}

for (const [locale, config] of Object.entries(LOCALES)) {
    test.describe(`组件画廊（${locale}）`, () => {
        test('登记项全部真实渲染且根类名存在', async ({ page }) => {
            await openGallery(page, config.page)

            await expect(page.locator(GROUP_TITLE)).toHaveText(EXPECTED_GROUPS[locale as 'zh' | 'en'])

            for (const entry of entries) {
                const card = page.locator(CARD).filter({ has: page.getByRole('link', { name: entry.name, exact: true }) })
                await expect(card, `${entry.name} 卡应存在`).toHaveCount(1)
                if (TEXTLESS_STAGE[entry.name]) {
                    await expect(
                        card.locator(STAGE).first().locator(TEXTLESS_STAGE[entry.name]),
                        `${entry.name} stage 应渲染关键控件`,
                    ).toHaveCount(1)
                } else {
                    await expect(card.locator(STAGE).first(), `${entry.name} stage 应非空`).not.toBeEmpty()
                }
                if (NON_ROOT_IN_STAGE.has(entry.name)) {
                    continue
                }
                await expect(
                    card.locator(`.caomei-${toKebabCase(entry.name)}`).first(),
                    `${entry.name} 根类名应存在于 stage 内`,
                ).toHaveCount(1)
            }
        })

        test('四档视口无横向溢出且列数符合', async ({ page }) => {
            await openGallery(page, config.page)

            for (const viewport of VIEWPORTS) {
                await page.setViewportSize({ width: viewport.width, height: viewport.height })
                const metrics = await page.evaluate(() => ({
                    scrollWidth: document.documentElement.scrollWidth,
                    clientWidth: document.documentElement.clientWidth,
                }))
                expect(
                    metrics.scrollWidth,
                    `${viewport.width}px 横向溢出：${metrics.scrollWidth} > ${metrics.clientWidth}`,
                ).toBeLessThanOrEqual(metrics.clientWidth + 1)

                const columns = await page.locator(GRID).first().evaluate(
                    (element) => getComputedStyle(element).gridTemplateColumns.split(' ').filter(Boolean).length,
                )
                expect(columns, `${viewport.width}px 网格列数（实测 ${columns}）`).toBe(viewport.columns)
            }
        })

        test('卡片链接 locale 前缀正确且 HTTP 200', async ({ page }) => {
            await openGallery(page, config.page)

            const hrefs = await page.locator(CARD_LINK).evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
            expect(hrefs, '卡片链接数应与登记项一致').toHaveLength(entries.length)

            for (const href of hrefs) {
                expect(href, `链接应带 locale 前缀 ${config.prefix}`).toMatch(new RegExp(`^${config.prefix}/components/[a-z0-9-]+$`))
                const response = await page.request.get(href)
                expect(response.status(), `${href} 应返回 200`).toBe(200)
            }
        })

        test('同行卡片对齐且溢出预览顶部可达、可滚到底', async ({ page }) => {
            await page.setViewportSize({ width: 1440, height: 1000 })
            await openGallery(page, config.page)

            // 1) 同行对齐：同一网格行的卡片，「名称」起始线与预览区高度必须唯一
            //    （2026-09-30 用户报告的错位；预览区固定高度 + 网格行等高共同保证）
            const rows = await page.locator(CARD).evaluateAll((cards) => {
                const byRow = new Map<number, { nameTops: number[], previewHeights: number[] }>()
                for (const card of cards) {
                    const name = card.querySelector<HTMLElement>('.caomei-showcase__name')
                    const preview = card.querySelector<HTMLElement>('.caomei-showcase__preview')
                    if (!name || !preview) {
                        continue
                    }
                    const rowKey = Math.round(card.getBoundingClientRect().top)
                    const row = byRow.get(rowKey) ?? { nameTops: [], previewHeights: [] }
                    row.nameTops.push(Math.round(name.getBoundingClientRect().top))
                    row.previewHeights.push(Math.round(preview.getBoundingClientRect().height))
                    byRow.set(rowKey, row)
                }
                return [...byRow.values()]
            })
            expect(rows.length, '应至少解析出一行卡片').toBeGreaterThan(0)
            for (const row of rows) {
                expect(
                    new Set(row.nameTops).size,
                    `同一行卡片的名称起始线应一致（实测 ${row.nameTops.join(' / ')}）`,
                ).toBe(1)
                expect(new Set(row.previewHeights).size, '同一行预览区高度应一致').toBe(1)
            }

            // 2) 溢出预览：`scrollTop = 0` 时 stage 顶部不得被裁到可视区之上（安全居中），
            //    且确有可滚动量（内容完整可达，非裁切不可恢复）
            const overflow = await page.locator(PREVIEW).evaluateAll((previews) => {
                const result: { stageTop: number, maxScroll: number }[] = []
                for (const preview of previews) {
                    if (preview.scrollHeight <= preview.clientHeight) {
                        continue
                    }
                    const stage = preview.querySelector<HTMLElement>('.caomei-showcase__stage')
                    if (!stage) {
                        continue
                    }
                    result.push({
                        stageTop: stage.getBoundingClientRect().top - preview.getBoundingClientRect().top,
                        maxScroll: preview.scrollHeight - preview.clientHeight,
                    })
                }
                return result
            })
            expect(overflow.length, '应存在溢出预览（Card / DataTable / RichTextEditor 等）').toBeGreaterThan(0)
            for (const item of overflow) {
                expect(item.stageTop, '溢出预览的顶部在未滚动时应可见（不得用 align-items: center）').toBeGreaterThanOrEqual(0)
                expect(item.maxScroll, '溢出预览应可滚动（内容可达）').toBeGreaterThan(0)
            }
        })

        test('预览区键盘可达并呈现焦点环', async ({ page }) => {
            await openGallery(page, config.page)

            // 键盘可达：聚焦实际溢出的预览区，方向键应滚动它（WCAG 2.1.1）
            const overflowIndexes = await page.locator('.caomei-showcase__preview').evaluateAll((nodes) =>
                nodes
                    .map((node, index) => (node.scrollHeight > node.clientHeight + 1 ? index : -1))
                    .filter((index) => index >= 0),
            )
            expect(overflowIndexes.length, '应存在可滚动的预览区（否则本用例无判别力）').toBeGreaterThan(0)
            const targetIndex = overflowIndexes[0]
            const scrollable = page.locator('.caomei-showcase__preview').nth(targetIndex)

            // 焦点环取值与 CDP 定位必须落在**同一个**预览区（与滚动断言同元素），避免两处各取首元素而错位
            const outlineOf = () => scrollable.evaluate((element) => {
                const computed = getComputedStyle(element)
                return {
                    style: computed.outlineStyle,
                    width: computed.outlineWidth,
                    color: computed.outlineColor,
                    offset: computed.outlineOffset,
                }
            })
            // 判别力前置：聚焦前不得有常驻描边（聚焦后键盘交互本身会触发 :focus-visible，故必须先取）
            expect((await outlineOf()).style, '聚焦前不应有常驻描边（判别力前置）').toBe('none')

            await scrollable.focus()
            await expect(scrollable, '预览区应可聚焦').toBeFocused()
            await page.keyboard.press('ArrowDown')
            await expect
                .poll(() => scrollable.evaluate((element) => element.scrollTop), { message: '方向键应滚动预览区' })
                .toBeGreaterThan(0)

            // 焦点环：用 CDP 强制伪类取证，不依赖 UA 的键盘启发式

            const cdp = await page.context().newCDPSession(page)
            try {
                await cdp.send('DOM.enable')
                await cdp.send('CSS.enable')
                // 用一次性标记把「目标预览区」暴露给 DOM.querySelector：CDP 只能按选择器取首元素
                await scrollable.evaluate((element) => {
                    element.setAttribute('data-focus-ring-target', '')
                })
                const { root } = await cdp.send('DOM.getDocument', { depth: -1 })
                const { nodeId } = await cdp.send('DOM.querySelector', {
                    nodeId: root.nodeId,
                    selector: '[data-focus-ring-target]',
                })
                expect(nodeId, '目标预览区未映射为 DOM 节点').not.toBe(0)

                await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['focus-visible'] })
                const ring = await outlineOf()
                expect(ring.style, ':focus-visible 应呈现描边').toBe('solid')
                expect(ring.width, '焦点环应为 2px').toBe('2px')
                expect(ring.color, '焦点环应有可辨颜色').not.toBe('rgba(0, 0, 0, 0)')
                expect(ring.offset, '焦点环内缩，避免被卡片圆角裁切').toBe('-2px')
                await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] })
            } finally {
                // 断言失败时也要清掉一次性标记（页面虽为一次性，但不留下临时属性）
                await scrollable
                    .evaluate((element) => {
                        element.removeAttribute('data-focus-ring-target')
                    })
                    .catch(() => undefined)
                await cdp.detach()
            }
        })

        test('Popconfirm 卡开启后确认面板出现且 Portal 到卡片之外', async ({ page }) => {
            await openGallery(page, config.page)

            await expect(page.locator(POPCONFIRM_CONTENT), '初始不应渲染确认面板').toHaveCount(0)

            const card = page.locator(CARD).filter({ has: page.getByRole('link', { name: 'Popconfirm', exact: true }) })
            await card.getByRole('button', { name: config.popconfirmTrigger }).click()

            const content = page.locator(POPCONFIRM_CONTENT)
            await expect(content, '开启后应渲染一个确认面板').toHaveCount(1)
            await expect(content).toBeVisible()

            const portal = await content.evaluate((element) => ({
                inBody: document.body.contains(element),
                insideCard: element.closest('.caomei-showcase__card') !== null,
            }))
            expect(portal.inBody, '确认面板应挂在 body 下').toBe(true)
            expect(portal.insideCard, '确认面板应 Portal 到卡片之外').toBe(false)
        })

        test('Dialog 卡开启后面板出现且 Portal 到卡片之外', async ({ page }) => {
            await openGallery(page, config.page)

            await expect(page.locator(DIALOG_CONTENT), '初始不应渲染对话框面板').toHaveCount(0)

            const card = page.locator(CARD).filter({ has: page.getByRole('link', { name: 'Dialog', exact: true }) })
            await card.getByRole('button', { name: config.triggerLabel }).click()

            const content = page.locator(DIALOG_CONTENT)
            await expect(content, '开启后应渲染一个对话框面板').toHaveCount(1)
            await expect(content).toBeVisible()

            const portal = await content.evaluate((element) => ({
                inBody: document.body.contains(element),
                insideCard: element.closest('.caomei-showcase__card') !== null,
            }))
            expect(portal.inBody, '面板应挂在 body 下').toBe(true)
            expect(portal.insideCard, '面板应 Portal 到卡片之外').toBe(false)
        })
    })
}

test.describe('文档站 landmark', () => {
    test('首页由主题层补 main landmark，文档页保持 VitePress 自带 main', async ({ page }) => {
        await page.goto('/', { waitUntil: 'domcontentloaded' })

        const homeLandmark = page.locator('main, [role="main"]')
        await expect(homeLandmark, '首页应恰好有一个 main landmark').toHaveCount(1)
        await expect(homeLandmark, '首页 landmark 应是内容区本身（不插入包裹层）').toHaveAttribute('id', 'VPContent')
        await expect(page.locator('#VPContent .VPHome'), '首页内容仍在内容区内').toHaveCount(1)

        await page.goto('/components/button', { waitUntil: 'domcontentloaded' })

        await expect(page.locator('main'), '文档页应恰好有一个原生 main').toHaveCount(1)
        await expect(page.locator('#VPContent')).toHaveCount(1)
        await expect(page.locator('#VPContent'), '文档页不应给内容区重复声明 landmark').not.toHaveAttribute('role', 'main')

        // 客户端导航（非整页刷新）：文档页 → 文档页 → 首页，landmark 数量恒为 1 且首页角色复原
        await page.locator('.VPSidebar a[href="/components/button-group"]').first().click()
        await expect(page).toHaveURL(/\/components\/button-group/)
        await expect(page.locator('main, [role="main"]')).toHaveCount(1)
        await expect(page.locator('#VPContent')).not.toHaveAttribute('role', 'main')

        await page.locator('.VPNavBarTitle a').click()
        await expect(page).toHaveURL(/\/$/)
        await expect(page.locator('main, [role="main"]')).toHaveCount(1)
        await expect(page.locator('#VPContent')).toHaveAttribute('role', 'main')
    })
})
