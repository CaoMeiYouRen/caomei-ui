import { expect, test, type Page } from '@playwright/test'

/**
 * 组件尺寸门禁（真实浏览器几何）。
 *
 * 定位：`check:design` 守住静态声明，本套件守住**渲染后的几何结果**，覆盖设计规范中
 * 「对齐 / 对称 / 布局 / 边距 / 内容型默认宽度」这些无法由 CSS 文本可靠推断的约束。
 *
 * 测量对象（夹具 `#component-geometry`）：
 * - TimePicker 三种模式（input / wheel / both）与含秒 / 分钟 / 不补 0 档位；
 * - DatePicker（日期 / 日期时间）；
 * - Select / Input 作为宽度对照。
 *
 * 断言口径：
 * - 同一组件的所有模式字段宽 / 高 / 内边距 / 圆角 / 字号 / 段位宽度一致；段位起点在 input / wheel 严格一致，both 为滚轮入口让位（左移预留）且末段右缘不伸到入口下方；
 * - 滚轮入口贴字段右缘（按字段 padding 计算内容盒右缘）；
 * - 弹层以整条字段为锚点，两种滚轮模式的相对位置一致；
 * - 时间 / 日期默认宽度按内容封顶，不继承选择器家族的 20rem；
 * - 禁用态不改变布局尺寸；
 * - 标签与字段间距、左右内边距对称。
 */

const ROOT = '#component-geometry'
const TIME_MODES = {
    input: `${ROOT} #geometry-time-input`,
    wheel: `${ROOT} #geometry-time-wheel`,
    both: `${ROOT} #geometry-time-both`,
} as const

interface BoxMetric {
    x: number
    y: number
    width: number
    height: number
}

interface FieldMetric extends BoxMetric {
    paddingLeft: number
    paddingRight: number
    borderRadius: string
    fontSize: string
    segmentCount: number
    segmentWidths: number[]
    segmentOffsets: number[]
    /** 每个分隔符中心相对字段左缘的偏移 */
    separatorCenters: number[]
    /** 相邻段位盒边界（左段右缘 + 右段左缘的中点） */
    segmentBoundaries: number[]
    labelGap: number | null
    /** both 模式滚轮入口左缘相对字段左缘的偏移；无入口时为 null */
    triggerLeft: number | null
}

interface TriggerMetric extends BoxMetric {
    rightInset: number
}

async function measureTimeField(page: Page, rootSelector: string): Promise<FieldMetric> {
    return page.locator(rootSelector).evaluate((root) => {
        const field = root.querySelector<HTMLElement>('.caomei-time-picker__field')
        const label = root.querySelector<HTMLElement>('.caomei-time-picker__label')
        if (!field) {
            throw new Error('缺少 .caomei-time-picker__field')
        }
        const rect = field.getBoundingClientRect()
        const style = getComputedStyle(field)
        const segments = [...field.querySelectorAll<HTMLElement>('.caomei-time-picker__segment')]
        const segmentRects = segments.map((element) => element.getBoundingClientRect())
        const separators = [...field.querySelectorAll<HTMLElement>('.caomei-time-picker__separator')]
        const peekTrigger = field.querySelector<HTMLElement>('.caomei-time-picker__wheel-trigger')
            ?? field.querySelector<HTMLElement>('.caomei-time-picker__wheel-icon')
        return {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
            paddingLeft: Number.parseFloat(style.paddingLeft),
            paddingRight: Number.parseFloat(style.paddingRight),
            borderRadius: style.borderRadius,
            fontSize: style.fontSize,
            segmentCount: segments.length,
            segmentWidths: segmentRects.map((segmentRect) => segmentRect.width),
            segmentOffsets: segmentRects.map((segmentRect) => segmentRect.x - rect.x),
            triggerLeft: peekTrigger ? peekTrigger.getBoundingClientRect().x - rect.x : null,
            separatorCenters: separators.map((element) => {
                const separatorRect = element.getBoundingClientRect()
                return separatorRect.x + separatorRect.width / 2 - rect.x
            }),
            segmentBoundaries: segmentRects.slice(0, -1).map((segmentRect, index) => {
                const next = segmentRects[index + 1]
                return (segmentRect.right + next.left) / 2 - rect.x
            }),
            labelGap: label ? rect.top - label.getBoundingClientRect().bottom : null,
        }
    })
}

async function measureDateField(page: Page, selector: string): Promise<BoxMetric> {
    return page.locator(selector).evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
    })
}

async function measureTrigger(page: Page, selector: string, triggerSelector: string): Promise<TriggerMetric> {
    return page.locator(selector).evaluate((root, innerSelector) => {
        const field = root.querySelector<HTMLElement>('.caomei-time-picker__field')
        const trigger = root.querySelector<HTMLElement>(innerSelector)
        if (!field || !trigger) {
            throw new Error('缺少字段或滚轮入口')
        }
        const fieldRect = field.getBoundingClientRect()
        const triggerRect = trigger.getBoundingClientRect()
        const style = getComputedStyle(field)
        return {
            x: triggerRect.x,
            y: triggerRect.y,
            width: triggerRect.width,
            height: triggerRect.height,
            rightInset: fieldRect.right - Number.parseFloat(style.paddingRight) - triggerRect.right,
        }
    }, triggerSelector)
}

async function openPanel(page: Page, rootSelector: string): Promise<void> {
    const trigger = rootSelector === TIME_MODES.wheel
        ? `${rootSelector} .caomei-time-picker__trigger--fill`
        : `${rootSelector} .caomei-time-picker__wheel-trigger`
    await page.locator(trigger).click()
    await expect(page.locator('.caomei-time-picker__content')).toBeVisible()
}

async function panelDelta(page: Page, rootSelector: string): Promise<{ x: number, y: number }> {
    await openPanel(page, rootSelector)
    const panel = page.locator('.caomei-time-picker__content')
    const metrics = await panel.evaluate((element, root) => {
        const field = document.querySelector<HTMLElement>(`${root} .caomei-time-picker__field`)
        if (!field) {
            throw new Error('缺少字段')
        }
        const panelRect = element.getBoundingClientRect()
        const fieldRect = field.getBoundingClientRect()
        return {
            x: panelRect.x - fieldRect.x,
            y: panelRect.y - fieldRect.bottom,
        }
    }, rootSelector)
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    return metrics
}

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.locator(ROOT).scrollIntoViewIfNeeded()
})

test.describe('组件尺寸门禁', () => {
    test('时间 / 日期默认宽度按内容封顶，不跟随选择器家族 20rem', async ({ page }) => {
        const [input, wheel, both] = await Promise.all([
            measureTimeField(page, TIME_MODES.input),
            measureTimeField(page, TIME_MODES.wheel),
            measureTimeField(page, TIME_MODES.both),
        ])
        // wheel / both 使用同一入口预留档位，两种滚轮模式宽度必须一致。
        expect(
            Math.abs(wheel.width - both.width),
            `wheel / both 宽度应一致，实测 ${wheel.width} / ${both.width}`,
        ).toBeLessThanOrEqual(0.5)
        // 无入口形态按内容收敛：段位 + 两个分隔符 + 左右内边距 + 边框 ≈ 150px。
        expect(input.width, '无入口字段宽度应收敛到内容宽度').toBeGreaterThanOrEqual(140)
        expect(input.width, '无入口字段不得再保留入口档位的空白').toBeLessThanOrEqual(160)
        expect(wheel.width, '滚轮模式仅保留入口预留').toBeLessThanOrEqual(188)
        expect(both.width, 'both 模式保留为入口预留的内容档位（11.5rem = 184px）').toBeLessThanOrEqual(185)
        expect(both.width, 'both 模式应宽于无入口模式').toBeGreaterThan(input.width + 20)

        // 输入模式无入口：左右留白 ≤ 0.5px（无额外留白）。
        {
            const first = input.segmentOffsets[0] ?? 0
            const last = (input.segmentOffsets.at(-1) ?? 0) + (input.segmentWidths.at(-1) ?? 0)
            const contentLeft = input.paddingLeft + 1
            const contentRight = input.width - input.paddingRight - 1
            expect(Math.abs(first - contentLeft), 'input: 段组左侧不得残留空白').toBeLessThanOrEqual(0.5)
            expect(Math.abs(contentRight - last), 'input: 段组右侧不得残留空白').toBeLessThanOrEqual(0.5)
        }
        // 滚轮模式为右侧入口预留空间：末段与入口之间至少留 space-1。
        {
            const last = (wheel.segmentOffsets.at(-1) ?? 0) + (wheel.segmentWidths.at(-1) ?? 0)
            expect(wheel.triggerLeft, 'wheel: 应渲染滚轮入口').not.toBeNull()
            if (wheel.triggerLeft !== null) {
                expect(wheel.triggerLeft - last, 'wheel: 末段与入口至少间隔 space-1').toBeGreaterThanOrEqual(4)
            }
            expect(wheel.width, 'wheel: 为入口预留后应宽于输入模式').toBeGreaterThan(input.width)
        }

        const minuteOnly = await measureTimeField(page, `${ROOT} #geometry-time-minute`)
        // 分钟精度少一个段位 + 一个分隔符，应明显更窄。
        expect(minuteOnly.width, '分钟精度应使用更窄的内容宽度').toBeLessThanOrEqual(137)
        expect(minuteOnly.width).toBeLessThan(input.width - 20)

        const twelveHour = await measureTimeField(page, `${ROOT} #geometry-time-12`)
        // 12 小时制追加日序档位，仍按内容收敛。
        expect(twelveHour.width, '12 小时制应使用含日序的内容宽度').toBeLessThanOrEqual(245)
        expect(twelveHour.width, '12 小时制宽度应大于 24 小时制').toBeGreaterThan(input.width)

        const date = await measureDateField(page, `${ROOT} #geometry-date`)
        // 12rem = 192px。
        expect(date.width, '日期默认宽度应为日期内容宽度').toBeLessThanOrEqual(193)
        const dateTime = await measureDateField(page, `${ROOT} #geometry-date-time`)
        // 15rem = 240px。
        expect(dateTime.width, '含时间的日期宽度应为日期时间内容宽度').toBeLessThanOrEqual(241)
        expect(dateTime.width).toBeGreaterThan(date.width)

        const month = await measureDateField(page, `${ROOT} #geometry-date-month`)
        // 13rem = 208px（月 / 年粒度档位）。
        expect(month.width, '月份默认宽度应使用粒度档位').toBeLessThanOrEqual(209)
        expect(month.width, '月份宽度应大于日期档位，证明 13rem 档位生效').toBeGreaterThan(date.width)
        const year = await measureDateField(page, `${ROOT} #geometry-date-year`)
        expect(year.width, '年份默认宽度应使用粒度档位').toBeLessThanOrEqual(209)
        expect(year.width, '年份宽度应大于日期档位，证明 13rem 档位生效').toBeGreaterThan(date.width)

        const select = await measureDateField(page, `${ROOT} #geometry-select`)
        expect(select.width, '选择器仍保持 20rem 上限作为对照').toBeGreaterThanOrEqual(319)
        expect(input.width, '时间选择器应明显窄于普通选择器').toBeLessThan(select.width - 100)
    })

    test('三种模式的字段高度 / 内边距 / 圆角与段位布局符合约定', async ({ page }) => {
        const metrics = await Promise.all(
            Object.values(TIME_MODES).map((selector) => measureTimeField(page, selector)),
        )
        const [base] = metrics

        for (const [index, metric] of metrics.entries()) {
            const label = Object.keys(TIME_MODES)[index]
            expect(metric.height, `${label}: 字段高度应与输入模式一致`).toBeCloseTo(base.height, 0)
            expect(metric.paddingLeft, `${label}: 左内边距应一致`).toBeCloseTo(base.paddingLeft, 0)
            expect(metric.paddingRight, `${label}: 右内边距应一致`).toBeCloseTo(base.paddingRight, 0)
            expect(metric.paddingLeft, `${label}: 左右内边距应对称`).toBeCloseTo(metric.paddingRight, 0)
            expect(metric.borderRadius, `${label}: 圆角应一致`).toBe(base.borderRadius)
            expect(metric.fontSize, `${label}: 字号应一致`).toBe(base.fontSize)
            expect(metric.segmentCount, `${label}: 段位数量应一致（时 / 分 / 秒）`).toBe(base.segmentCount)
            expect(metric.segmentWidths, `${label}: 段位宽度应一致`).toHaveLength(base.segmentWidths.length)
            for (const [segmentIndex, width] of metric.segmentWidths.entries()) {
                expect(width, `${label}: 第 ${segmentIndex + 1} 段宽度应一致`).toBeCloseTo(base.segmentWidths[segmentIndex], 0)
            }
            if (label === 'both') {
                // 入口绝对定位于右缘且不占段位空间：both 保留内容档位并为入口预留右侧空间，
                // 段组在「扣除预留后的剩余空间」内居中；末段不得伸到入口下方。
                const first = metric.segmentOffsets[0] ?? 0
                const last = (metric.segmentOffsets.at(-1) ?? 0) + (metric.segmentWidths.at(-1) ?? 0)
                const contentLeft = metric.paddingLeft + 1
                const reservedStart = (metric.triggerLeft ?? metric.width) - 4
                expect(first, `${label}: 段组应在内容盒内`).toBeGreaterThanOrEqual(contentLeft - 0.5)
                expect(
                    Math.abs((first - contentLeft) - (reservedStart - last)),
                    `${label}: 段组应在入口预留后的空间内居中`,
                ).toBeLessThanOrEqual(1.5)
            } else if (label === 'wheel') {
                const last = (metric.segmentOffsets.at(-1) ?? 0) + (metric.segmentWidths.at(-1) ?? 0)
                expect(metric.triggerLeft, 'wheel: 应渲染滚轮入口').not.toBeNull()
                if (metric.triggerLeft !== null) {
                    expect(metric.triggerLeft - last, 'wheel: 末段与入口至少间隔 space-1').toBeGreaterThanOrEqual(4)
                }
            } else {
                for (const [segmentIndex, offset] of metric.segmentOffsets.entries()) {
                    expect(offset, `${label}: 第 ${segmentIndex + 1} 段起点应一致`).toBeCloseTo(base.segmentOffsets[segmentIndex], 0)
                }
            }
            expect(metric.labelGap, `${label}: 标签与字段间距应一致`).toBeCloseTo(base.labelGap ?? 0, 0)
            expect(metric.labelGap, `${label}: 标签与字段间距应取 space-1（4px）`).toBeCloseTo(4, 0)
            expect(metric.separatorCenters, `${label}: 分隔符数量应与段位匹配`).toHaveLength(metric.segmentCount - 1)
            for (const [separatorIndex, center] of metric.separatorCenters.entries()) {
                expect(
                    Math.abs(center - metric.segmentBoundaries[separatorIndex]),
                    `${label}: 第 ${separatorIndex + 1} 个冒号应落在相邻数字正中间`,
                ).toBeLessThanOrEqual(0.5)
            }
        }

        const bothMetric = metrics[Object.keys(TIME_MODES).indexOf('both')]
        const lastSegmentRight = (bothMetric.segmentOffsets.at(-1) ?? 0) + (bothMetric.segmentWidths.at(-1) ?? 0)
        const bothTriggerLeft = bothMetric.triggerLeft
        expect(bothTriggerLeft, 'both 模式应渲染滚轮入口').not.toBeNull()
        if (bothTriggerLeft === null) {
            return
        }
        expect(
            bothTriggerLeft - lastSegmentRight,
            'both 末段右缘不得伸到滚轮入口下方（重叠收窄）',
        ).toBeGreaterThanOrEqual(0.5)
    })

    test('滚轮入口贴字段右缘，两种滚轮模式一致', async ({ page }) => {
        const wheelArrow = await measureTrigger(page, TIME_MODES.wheel, '.caomei-time-picker__wheel-icon')
        expect(wheelArrow.rightInset, '滚轮箭头右缘应贴字段内容盒右缘').toBeLessThanOrEqual(1)
        expect(wheelArrow.rightInset).toBeGreaterThanOrEqual(-1)

        const bothTrigger = await measureTrigger(page, TIME_MODES.both, '.caomei-time-picker__wheel-trigger')
        expect(bothTrigger.rightInset, '输入 + 滚轮入口右缘应贴字段内容盒右缘').toBeLessThanOrEqual(1)
        expect(bothTrigger.rightInset).toBeGreaterThanOrEqual(-1)
        expect(bothTrigger.width, '输入 + 滚轮入口应有可点击尺寸').toBeGreaterThanOrEqual(24)
    })

    test('弹层以整条字段为锚点，两种滚轮模式的相对位置一致', async ({ page }) => {
        const wheelDelta = await panelDelta(page, TIME_MODES.wheel)
        const bothDelta = await panelDelta(page, TIME_MODES.both)

        expect(Math.abs(wheelDelta.x), '滚轮模式弹层应与字段左缘对齐').toBeLessThanOrEqual(1)
        expect(Math.abs(bothDelta.x), '输入 + 滚轮模式弹层应与字段左缘对齐').toBeLessThanOrEqual(1)
        expect(wheelDelta.x, '两种模式的水平偏移应一致').toBeCloseTo(bothDelta.x, 0)
        expect(wheelDelta.y, '两种模式的垂直偏移应一致').toBeCloseTo(bothDelta.y, 0)
    })

    test('滚轮面板与字段等宽，时分秒中心与字段对齐', async ({ page }) => {
        for (const selector of [TIME_MODES.wheel, TIME_MODES.both]) {
            await openPanel(page, selector)
            const metrics = await page.locator('.caomei-time-picker__content').evaluate((panel, root) => {
                const field = document.querySelector<HTMLElement>(`${root} .caomei-time-picker__field`)
                if (!field) {
                    throw new Error('缺少字段')
                }
                const center = (element: Element): number => {
                    const rect = element.getBoundingClientRect()
                    return rect.x + rect.width / 2
                }
                const segments = [...field.querySelectorAll('.caomei-time-picker__segment')].map(center)
                const options = [...panel.querySelectorAll('.caomei-time-wheel__option--selected')].map(center)
                return {
                    fieldWidth: field.getBoundingClientRect().width,
                    panelWidth: panel.getBoundingClientRect().width,
                    segments,
                    options,
                }
            }, selector)

            expect(metrics.panelWidth, `${selector}: 面板应与字段等宽`).toBeCloseTo(metrics.fieldWidth, 0)
            expect(metrics.options, `${selector}: 选中时分秒中心应与字段段位一致`).toHaveLength(3)
            expect(metrics.options).toHaveLength(metrics.segments.length)
            for (const [index, center] of metrics.options.entries()) {
                expect(center, `${selector}: 第 ${index + 1} 段中心应对齐`).toBeCloseTo(metrics.segments[index], 0)
            }
            await page.keyboard.press('Escape')
            await expect(page.locator('.caomei-time-picker__content')).toBeHidden()
        }
    })

    test('表单控件高度与圆角遵守字段外壳规范', async ({ page }) => {
        const selectors = [
            `${ROOT} .caomei-input`,
            `${ROOT} .caomei-input-number`,
            `${ROOT} #geometry-select`,
            `${ROOT} #geometry-date`,
            `${ROOT} #geometry-time-input .caomei-time-picker__field`,
            `${ROOT} .caomei-button`,
        ]
        const metrics = await Promise.all(selectors.map((selector) => page.locator(selector).evaluate((element) => {
            const rect = element.getBoundingClientRect()
            const style = getComputedStyle(element)
            return { height: rect.height, radius: style.borderRadius }
        })))
        for (const [index, metric] of metrics.entries()) {
            expect(metric.height, `${selectors[index]} 高度应取 control-height-md（36px）`).toBeCloseTo(36, 0)
            expect(metric.radius, `${selectors[index]} 圆角应取 radius-md，基准 ${metrics[0].radius}`).toBe(metrics[0].radius)
        }
    })

    test('禁用态不改变布局尺寸', async ({ page }) => {
        const enabled = await measureTimeField(page, TIME_MODES.input)
        const disabled = await measureTimeField(page, `${ROOT} #geometry-time-disabled`)

        expect(disabled.width).toBeCloseTo(enabled.width, 0)
        expect(disabled.height).toBeCloseTo(enabled.height, 0)
        expect(disabled.paddingLeft).toBeCloseTo(enabled.paddingLeft, 0)
        expect(disabled.segmentOffsets).toHaveLength(enabled.segmentOffsets.length)
        for (const [index, offset] of disabled.segmentOffsets.entries()) {
            expect(offset, `第 ${index + 1} 段起点不应因禁用变化`).toBeCloseTo(enabled.segmentOffsets[index], 0)
        }
    })

    test('窄屏下字段不超出宿主，标签与字段不横向溢出', async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 800 })
        await page.locator(ROOT).scrollIntoViewIfNeeded()
        const result = await page.locator(ROOT).evaluate((root) => {
            const fields = [...root.querySelectorAll<HTMLElement>('.caomei-time-picker__field, .caomei-date-picker')]
            return fields.map((field) => {
                const rect = field.getBoundingClientRect()
                return {
                    left: rect.left,
                    right: rect.right,
                    scrollWidth: field.scrollWidth,
                    clientWidth: field.clientWidth,
                }
            })
        })
        for (const field of result) {
            expect(field.left).toBeGreaterThanOrEqual(-1)
            expect(field.right).toBeLessThanOrEqual(321)
            expect(field.scrollWidth, '字段内容不得横向溢出').toBeLessThanOrEqual(field.clientWidth + 1)
        }
    })

    test('InputNumber 步进按钮让位数值区：默认上限下 11 位分组数字完整可见', async ({ page }) => {
        const input = page.locator(`${ROOT} #geometry-input-number`)
        const field = input.locator('xpath=..')
        await field.evaluate((element) => {
            element.style.width = '192px'
            element.style.maxWidth = '192px'
        })
        await input.click()
        await input.fill('40000000000')
        await page.keyboard.press('Enter')

        const metrics = await field.evaluate((element) => {
            const control = element.querySelector('input') as HTMLInputElement
            const buttons = [...element.querySelectorAll<HTMLElement>('.caomei-input-number__button')]
            return {
                value: control.value,
                textArea: control.clientWidth,
                textWidth: control.scrollWidth,
                buttonWidths: buttons.map((button) => button.getBoundingClientRect().width),
                paddingInline: getComputedStyle(element).paddingLeft,
            }
        })

        expect(metrics.value).toBe('40,000,000,000')
        expect(metrics.paddingInline, '有步进按钮时外壳左右内边距为 0').toBe('0px')
        expect(metrics.buttonWidths).toHaveLength(2)
        for (const width of metrics.buttonWidths) {
            expect(width, '步进按钮宽度下限 24px（WCAG 2.5.8）').toBeGreaterThanOrEqual(24)
            expect(width, '默认 12rem 上限下步进按钮宽度上限 27px').toBeLessThanOrEqual(27)
        }
        expect(metrics.textWidth, '默认 12rem 宽下数值应完整可见').toBeLessThanOrEqual(metrics.textArea)
    })

    test('InputNumber 步进按钮随可用宽度动态放大，触摸密度最高 44px', async ({ page }) => {
        const input = page.locator(`${ROOT} #geometry-input-number`)
        const field = input.locator('xpath=..')
        const readButtons = () => field.evaluate((element) => [...element.querySelectorAll<HTMLElement>('.caomei-input-number__button')]
            .map((button) => {
                const rect = button.getBoundingClientRect()
                return { width: rect.width, height: rect.height }
            }))

        // 极窄容器：落到 24px 下限（WCAG 2.5.8），数值区继续让位
        await field.evaluate((element) => {
            element.style.width = '160px'
            element.style.maxWidth = 'none'
        })
        await expect.poll(async () => (await readButtons())[0].width).toBeCloseTo(24, 0)

        // 默认 12rem 上限：按钮保持在 24–27px（数值区优先）
        await field.evaluate((element) => {
            element.style.width = '192px'
            element.style.maxWidth = '192px'
        })
        const narrow = await readButtons()
        expect(narrow).toHaveLength(2)
        for (const button of narrow) {
            expect(button.width).toBeGreaterThanOrEqual(24)
            expect(button.width).toBeLessThanOrEqual(27)
        }

        // 中等容器（240px）：按 14% 连续放大，未到上限
        await field.evaluate((element) => {
            element.style.width = '240px'
            element.style.maxWidth = 'none'
        })
        const medium = await readButtons()
        for (const button of medium) {
            expect(button.width).toBeGreaterThan(27)
            expect(button.width).toBeLessThan(36)
            expect(button.width).toBeCloseTo(33.3, 0)
        }

        // 宽容器（桌面 md）：按钮放大到与控件等高 36px
        await field.evaluate((element) => {
            element.style.width = '320px'
            element.style.maxWidth = 'none'
        })
        await expect.poll(async () => (await readButtons())[0].width).toBeCloseTo(36, 0)
        const wide = await readButtons()
        for (const button of wide) {
            expect(button.width).toBeGreaterThan(27)
            expect(button.width).toBeCloseTo(36, 0)
        }

        // 宽容器 + 触摸密度：按钮放大到 44px 目标上限
        await field.evaluate((element) => {
            element.style.width = '360px'
            element.style.maxWidth = 'none'
            element.setAttribute('data-density', 'touch')
        })
        await expect.poll(async () => (await readButtons())[0].width).toBeCloseTo(44, 0)
        const touch = await readButtons()
        for (const button of touch) {
            expect(button.width).toBeCloseTo(44, 0)
            expect(button.height, '触摸密度放大控件高度，按钮高度随控件内容高').toBeGreaterThan(36)
        }
    })

    test('几何快照留档', async ({ page }, testInfo) => {
        const screenshot = await page.locator(ROOT).screenshot()
        await testInfo.attach('component-geometry.png', {
            body: screenshot,
            contentType: 'image/png',
        })
    })
})
