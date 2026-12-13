import { expect, test as base, type Locator } from '@playwright/test'

/**
 * Cascader 面板样式的真实浏览器几何守卫（常驻）。
 *
 * 背景：面板经 `PopoverPortal` 挂到 `body`，scoped 的 `data-v` 落在 popper 包裹层而非面板本体，
 * 组件内的 scoped 规则对面板根不生效——表现是面板退回 `.caomei-popover__content` 的基线
 * （`padding` 取 `--caomei-space-3`、圆角取 `--caomei-radius-lg`），Cascader 自己的
 * 「紧凑内边距 + md 圆角 + 列容器限宽」全部丢失。修法是改为命名空间化的非 scoped 规则
 * （与 Popover / Select / TreeSelect 同口径），本套件守住渲染结果，防回退。
 *
 * 断言口径（均可判别「规则未命中」与「规则命中」两种结果）：
 * - 面板 `padding` = `--caomei-space-1`（4px）；基线形态是 12px；
 * - 面板 `border-radius` = `--caomei-radius-md`（8px）；基线形态是 12px；
 * - 列容器 `max-width` = 面板上限扣除内边距与边框（`min(40rem, 80vw) - 2 × space-1 - 2px`）；
 *   基线形态是无限制（面板宽度决定）。
 */

/**
 * 夹具位置：Cascader 位于浮层对话框（`#overlay-in-dialog`）内，须先打开对话框。
 * 模态不改变面板自身的计算样式，故几何断言在模态内测量与模态外等价。
 */
const DIALOG_TRIGGER = '#overlay-in-dialog > button'
const DIALOG_CONTENT = '.caomei-dialog__content'
const TRIGGER = '#overlay-cascader .caomei-cascader__trigger'
const PANEL = '.caomei-cascader__content'
const COLUMNS = '.caomei-cascader__columns'

/** 几何容差：吸收子像素取整 */
const TOLERANCE = 1

const test = base.extend<{ pageErrors: string[] }>({
    pageErrors: [async ({ page }, use) => {
        const errors: string[] = []
        page.on('console', (message) => {
            if (message.type() === 'error') {
                errors.push(`console.error: ${message.text()}`)
            }
        })
        page.on('pageerror', (error) => {
            errors.push(`pageerror: ${error.message}`)
        })

        await page.goto('/')
        await use(errors)
    }, { auto: true }],
})

test.afterEach(({ pageErrors }) => {
    expect(pageErrors, '页面不得产生 console error').toEqual([])
})

async function openPanel(page: import('@playwright/test').Page): Promise<Locator> {
    await page.locator(DIALOG_TRIGGER).click()
    await expect(page.locator(DIALOG_CONTENT)).toBeVisible()
    const trigger = page.locator(TRIGGER)
    await trigger.click()
    const panel = page.locator(PANEL)
    await expect(panel).toBeVisible()
    return panel
}

test.describe('Cascader 面板样式', () => {
    test('面板内边距与圆角取自 Cascader 自身的命名空间规则', async ({ page }) => {
        const panel = await openPanel(page)
        const metrics = await panel.evaluate((element) => {
            const style = getComputedStyle(element)
            return {
                paddingTop: style.paddingTop,
                paddingLeft: style.paddingLeft,
                borderRadius: style.borderTopLeftRadius,
            }
        })

        expect.soft(metrics.paddingTop, '面板上内边距应为 --caomei-space-1（4px）').toBe('4px')
        expect.soft(metrics.paddingLeft, '面板左内边距应为 --caomei-space-1（4px）').toBe('4px')
        expect(metrics.borderRadius, '面板圆角应为 --caomei-radius-md（8px）').toBe('8px')
    })

    test('列容器限宽等于面板内容盒，未被 popover 基线顶开', async ({ page }) => {
        const panel = await openPanel(page)
        const columns = panel.locator(COLUMNS)
        const metrics = await columns.evaluate((element) => {
            const rect = element.getBoundingClientRect()
            const panelElement = element.closest('.caomei-cascader__content') as HTMLElement
            const panelStyle = getComputedStyle(panelElement)
            return {
                width: rect.width,
                maxWidth: Number.parseFloat(getComputedStyle(element).maxWidth),
                panelMaxWidth: Number.parseFloat(panelStyle.maxWidth),
                panelChrome: Number.parseFloat(panelStyle.paddingLeft) + Number.parseFloat(panelStyle.paddingRight)
                    + Number.parseFloat(panelStyle.borderLeftWidth) + Number.parseFloat(panelStyle.borderRightWidth),
            }
        })

        const expectedMax = metrics.panelMaxWidth - metrics.panelChrome
        expect(metrics.width, '列容器宽度不应超过面板内容盒').toBeLessThanOrEqual(expectedMax + TOLERANCE)
        expect(Math.abs(metrics.maxWidth - expectedMax), '列容器 max-width 应扣除面板内边距与边框').toBeLessThanOrEqual(TOLERANCE)
        expect(metrics.panelMaxWidth, '面板上限不得超过 40rem').toBeLessThanOrEqual(640 + TOLERANCE)
    })

    test('列容器随内容收缩且悬停行铺满列宽，右侧不留死区', async ({ page }) => {
        const panel = await openPanel(page)

        const measure = () => panel.evaluate((element) => {
            const columns = element.querySelector('.caomei-cascader__columns') as HTMLElement
            const lists = [...columns.querySelectorAll('.caomei-cascader__column')] as HTMLElement[]
            const style = getComputedStyle(element)
            const option = lists[0].querySelector('.caomei-cascader__option') as HTMLElement
            return {
                panelInnerWidth: element.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight),
                panelScrollWidth: element.scrollWidth,
                panelClientWidth: element.clientWidth,
                columnsWidth: columns.getBoundingClientRect().width,
                columnSum: lists.reduce((sum, list) => sum + list.getBoundingClientRect().width, 0),
                columnClientWidth: lists[0].clientWidth,
                optionWidth: option.getBoundingClientRect().width,
            }
        })

        const single = await measure()
        // 面板不再被 popover 基线 min-width 撑宽：列容器宽度等于面板内容宽与各列宽度之和
        expect(Math.abs(single.columnsWidth - single.panelInnerWidth), '列容器应收缩到内容宽度，不被面板撑开').toBeLessThanOrEqual(TOLERANCE)
        expect(Math.abs(single.columnsWidth - single.columnSum), '列容器宽度应等于各列宽度之和').toBeLessThanOrEqual(TOLERANCE)
        expect(Math.abs(single.optionWidth - single.columnClientWidth), '悬停行应铺满列宽').toBeLessThanOrEqual(TOLERANCE)

        // 展开第二列后同样成立：面板不被 popover 的 20rem 上限裁掉末列
        await panel.locator('.caomei-cascader__option').first().click()
        await expect(panel.locator('.caomei-cascader__column')).toHaveCount(2)
        const multi = await measure()
        // 宽屏有足够空间时列容器等于各列之和、面板不裁末列；窄屏按既有口径在列容器内横向滚动
        if ((page.viewportSize()?.width ?? 0) >= 700) {
            expect(Math.abs(multi.columnsWidth - multi.columnSum), '多列时列容器宽度应等于各列宽度之和').toBeLessThanOrEqual(TOLERANCE)
            expect(multi.panelScrollWidth, '宽屏多列时面板不应出现横向裁剪').toBeLessThanOrEqual(multi.panelClientWidth + TOLERANCE)
        }
    })

    test('列和达到上限时列容器在面板内滚动，面板自身不横向溢出', async ({ page }) => {
        const panel = await openPanel(page)
        await panel.locator('.caomei-cascader__option').first().click()
        await expect(panel.locator('.caomei-cascader__column')).toHaveCount(2)
        // 把两列各放宽到 20rem（合计 640），超过面板内容盒上限，触发列容器限宽
        await panel.evaluate((element) => {
            element.querySelectorAll<HTMLElement>('.caomei-cascader__column').forEach((list) => {
                list.style.minWidth = '20rem'
                list.style.maxWidth = '20rem'
            })
        })
        const metrics = await panel.evaluate((element) => {
            const columns = element.querySelector('.caomei-cascader__columns') as HTMLElement
            return {
                panelScrollWidth: element.scrollWidth,
                panelClientWidth: element.clientWidth,
                columnsScrollWidth: columns.scrollWidth,
                columnsClientWidth: columns.clientWidth,
            }
        })

        expect(metrics.panelScrollWidth, '面板不应横向滚动').toBeLessThanOrEqual(metrics.panelClientWidth + TOLERANCE)
        expect(metrics.columnsScrollWidth, '列容器应在自身内部横向滚动').toBeGreaterThan(metrics.columnsClientWidth)
    })

    test('面板内多列可见且首列条目可点选', async ({ page }) => {
        const panel = await openPanel(page)
        const columns = panel.locator('.caomei-cascader__column')
        expect(await columns.count(), '示例数据应至少渲染一列').toBeGreaterThan(0)

        const firstOption = columns.first().locator('.caomei-cascader__option').first()
        await firstOption.click()
        // 点选后首列必然出现激活态（解释性证据：面板内元素样式与交互均未因 portal 失效）
        await expect(firstOption).toHaveClass(/caomei-cascader__option--active/u)
    })
})
