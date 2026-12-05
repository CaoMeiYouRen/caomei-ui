import { expect, test } from '@playwright/test'
import {
    collectHitTargetProblems,
    COMPOSITE_HOST,
    expectHitTargetGeometry,
    HIT_BOX,
    INSIDE_OFFSET,
    MIN_HIT_TARGETS,
    MIN_HIT_TARGETS_FORM,
    MIN_HIT_TARGETS_P2,
    minHitTargetDistance,
    P1_VISUAL_BOX,
} from './helpers/hit-target'

/**
 * P0 不可见命中区的常驻断言（响应式设计 §4 断言 7 / 触摸目标审计 §4 的 P0 行）。
 *
 * 覆盖 `#hit-target` 内全部 `.caomei-hit-target`：TagsInput / MultiSelect / AutoComplete 的
 * 值片删除按钮与「清空全部」、Password（Input 清除）、Tag 关闭、Message 关闭。判定方式为真实
 * 命中测试：以按钮中心为原点，在 24×24 方框内取 9 个点调用 `elementFromPoint`，命中元素必须是
 * 该按钮本身或其后代（伪元素命中会返回宿主元素）。探针本体与矩阵扩面用例共用
 * `helpers/hit-target.ts`。
 *
 * 判别力（负向对照）：
 * - 24px 方框**外**（四边与四角，±13px）不得命中该按钮；
 * - 夹具自建的 20px 普通按钮（不属于任何待演进目标）在同一探针下必须失败。
 *
 * 同时断言每个目标的视觉盒至少一边 < 24px（命中区是不可见扩展，不改变布局与视觉基线），
 * 并对受检目标数设**下界**：类被整体移除或夹具被删项时用例失败，而不是静默变绿。
 */

test.describe('P0 不可见命中区', () => {
    test('全部清除 / 关闭按钮的命中区 ≥24×24，且视觉盒不变', async ({ page }) => {
        await page.goto('/')

        const targets = page.locator('#hit-target .caomei-hit-target')
        const targetCount = await targets.count()
        expect(
            targetCount,
            '受检目标数不得低于下界（类被移除或夹具被删项时应失败，而非静默变绿）',
        ).toBeGreaterThanOrEqual(MIN_HIT_TARGETS)

        const failures = await collectHitTargetProblems(page, '#hit-target .caomei-hit-target')
        expect(failures).toEqual([])

        const minDistance = await minHitTargetDistance(page, '#hit-target .caomei-hit-target')
        expect(
            minDistance,
            `相邻 P0 目标的 Chebyshev 中心距 ${minDistance.toFixed(2)}px 应 ≥ ${HIT_BOX}px（否则方命中区重叠）`,
        ).toBeGreaterThanOrEqual(HIT_BOX)
    })

    test('负向对照：20px 普通按钮不应通过同一探针', async ({ page }) => {
        await page.goto('/')

        const control = page.locator('#hit-negative')
        await control.scrollIntoViewIfNeeded()
        const box = await control.boundingBox()
        expect(box, '负向对照应有可测量的几何').not.toBeNull()
        expect(await control.evaluate((element) => element.classList.contains('caomei-hit-target'))).toBe(false)

        const result = await page.evaluate(
            ({ selector, offsets }) => {
                const element = document.querySelector<HTMLElement>(selector)
                if (!element) {
                    return { hits: 0 }
                }
                const rect = element.getBoundingClientRect()
                const centerX = rect.left + rect.width / 2
                const centerY = rect.top + rect.height / 2
                let hits = 0
                for (const [offsetX, offsetY] of offsets) {
                    const hit = document.elementFromPoint(centerX + offsetX, centerY + offsetY)
                    if (hit && (hit === element || element.contains(hit))) {
                        hits += 1
                    }
                }
                return { hits }
            },
            { selector: '#hit-negative', offsets: [[INSIDE_OFFSET, 0], [-INSIDE_OFFSET, 0]] },
        )

        expect(result.hits, '20px 按钮在横向 24px 采样点不应命中（否则探针无判别力）').toBe(0)
    })

    test('负向对照：复合宿主视觉盒达到 24px 及以上时仍被判违规', async ({ page }) => {
        await page.goto('/')

        // 程序化造复合宿主：宽度超过命中区属正常（行盒内容），高度达到命中区则说明视觉盒被放大。
        // 两档样本（24 / 32）用于发现阈值被整体放宽（只取 24 时改成 `> 30` 仍会通过）。
        for (const height of [24, 32]) {
            await page.evaluate((boxHeight) => {
                const probe = document.createElement('div')
                probe.className = 'caomei-hit-target probe-composite-host'
                probe.style.cssText = `position: fixed; left: 8px; top: 8px; width: 68px; height: ${boxHeight}px; background: var(--caomei-color-bg)`
                document.body.append(probe)
            }, height)

            try {
                const failures = await collectHitTargetProblems(page, '.probe-composite-host', COMPOSITE_HOST)
                expect(
                    failures.some((failure) => failure.includes('宿主短边')),
                    `复合宿主 ${height}px 高应被拦下（否则口径失去判别力）：${failures.join('；')}`,
                ).toBe(true)
            } finally {
                await page.evaluate(() => document.querySelector('.probe-composite-host')?.remove())
            }
        }
    })
})

/**
 * P1 目标族（表单控件盒，见[触摸目标实测复核记录 §4](../../../docs/design/governance/2026-10-16-phase25-m2-2-touch-target-audit.md) 的 P1 行）。
 *
 * `visualBox` 是**该族宿主的视觉盒判据**：命中区是不可见扩展，宿主必须保持原尺寸。
 * 控件盒族给固定上限；RadioButton 根含标签文本，行盒高度随字体度量，用 `COMPOSITE_HOST`。
 * Chebyshev 配对只在族内进行（跨组件配对会把不同交互族的正常间距当成违规）。
 */
const P1_FAMILIES = [
    {
        key: 'checkbox',
        label: 'Checkbox 控制盒',
        selector: '#hit-form-checkbox .caomei-checkbox__control.caomei-hit-target',
        min: 2,
        visualBox: P1_VISUAL_BOX.checkbox,
    },
    {
        key: 'radio',
        label: 'RadioButton 根',
        selector: '#hit-form-radio .caomei-radio-button.caomei-hit-target',
        min: 6,
        visualBox: P1_VISUAL_BOX.radio,
    },
    {
        key: 'switch',
        label: 'Switch 轨道',
        selector: '#hit-form-switch .caomei-switch.caomei-hit-target',
        min: 2,
        visualBox: P1_VISUAL_BOX.switch,
    },
    {
        key: 'slider',
        label: 'Slider 滑柄',
        selector: '#hit-form-slider .caomei-slider__thumb.caomei-hit-target',
        min: 3,
        visualBox: P1_VISUAL_BOX.slider,
    },
    {
        key: 'color-area',
        label: 'ColorPicker 区域滑柄',
        selector: '#hit-form-color .caomei-color-picker__area-thumb.caomei-hit-target',
        min: 2,
        visualBox: P1_VISUAL_BOX.colorThumb,
    },
    {
        key: 'color-hue',
        label: 'ColorPicker 色相滑柄',
        selector: '#hit-form-color .caomei-color-picker__hue-thumb.caomei-hit-target',
        min: 2,
        visualBox: P1_VISUAL_BOX.colorThumb,
    },
] as const

/**
 * P2 目标族（行高受限 + 内联行，见[触摸目标实测复核记录 §4](../../../docs/design/governance/2026-10-16-phase25-m2-2-touch-target-audit.md) 的 P2 行）。
 *
 * 行高受限目标（Breadcrumb 链接 / DataTable 排序 / Select 清除）复用 P0/P1 的不可见 `::after`；
 * 字段族内联行只对**根容器无点击承接**的普通 Input 生效（其余三个组件的锚点已绑定点击聚焦，
 * 有效目标即锚点面，见交付记录）。
 */
const P2_FAMILIES = [
    {
        key: 'breadcrumb',
        label: 'Breadcrumb 链接',
        selector: '#hit-p2-limited .caomei-breadcrumb__link.caomei-hit-target',
        min: 2,
        // 链接高是文本行盒（随字体度量），不是控件盒：只要求短边 < 24
        visualBox: COMPOSITE_HOST,
    },
    {
        key: 'data-table-sort',
        label: 'DataTable 排序按钮',
        selector: '#hit-p2-limited .caomei-data-table__sort.caomei-hit-target',
        min: 3,
        // 排序按钮含表头文本：宽高都由内容行盒决定，不是控件盒
        visualBox: COMPOSITE_HOST,
    },
    {
        key: 'select-clear',
        label: 'Select 清除按钮',
        selector: '#hit-p2-limited .caomei-select__clear.caomei-hit-target',
        min: 1,
        visualBox: 20,
    },
] as const

test.describe('P2 行高受限目标不可见命中区', () => {
    test('行高受限目标的命中区 ≥24×24，且视觉盒不变', async ({ page }) => {
        await page.goto('/')

        const total = await page.locator('#hit-p2-limited .caomei-hit-target').count()
        expect(
            total,
            '受检目标总数不得低于下界（类被整体移除或夹具被删项时应失败，而非静默变绿）',
        ).toBeGreaterThanOrEqual(MIN_HIT_TARGETS_P2)

        let counted = 0
        for (const family of P2_FAMILIES) {
            const count = await expectHitTargetGeometry(page, family.selector, family.label, family.visualBox)
            expect(
                count,
                `${family.label} 受检目标数 ${count} 不得低于下界 ${family.min}`,
            ).toBeGreaterThanOrEqual(family.min)
            counted += count
        }
        expect(counted, '分族计数须覆盖全部 P2 行高受限目标（防漏检 / 重复计数）').toBe(total)

        const distance = await minHitTargetDistance(page, '#hit-p2-limited .caomei-hit-target')
        expect(
            distance,
            `相邻 P2 目标的 Chebyshev 中心距 ${distance.toFixed(2)}px 应 ≥ ${HIT_BOX}px`,
        ).toBeGreaterThanOrEqual(HIT_BOX)
    })

    test('字段空白处点击聚焦输入框（24px 内、16px 行盒外）', async ({ page }) => {
        await page.goto('/')

        const families = [
            { id: 'hit-p2-input', field: '.caomei-input', label: '普通 Input' },
            { id: 'hit-p2-tags', field: '.caomei-tags-input', label: 'TagsInput' },
            { id: 'hit-p2-multi', field: '.caomei-multi-select', label: 'MultiSelect' },
            { id: 'hit-p2-auto', field: '.caomei-auto-complete', label: 'AutoComplete' },
        ] as const

        for (const family of families) {
            const field = page.locator(`#${family.id} ${family.field}`)
            await expect(field).toBeVisible()
            await field.scrollIntoViewIfNeeded()
            const box = await field.boundingBox()
            expect(box, `${family.label} 应有可测量的几何`).not.toBeNull()
            const { x = 0, y = 0, width = 0, height = 0 } = box ?? {}

            // 取字段中心上方 13px（在 24px 命中区内、16px 输入行盒外），应聚焦到内部输入框
            await page.mouse.click(x + width * 0.8, y + height / 2 - 13)
            const focusedTag = await page.evaluate(() => document.activeElement?.tagName ?? '')
            expect(focusedTag, `${family.label} 的字段空白处应聚焦内部输入框`).toBe('INPUT')
            await page.keyboard.press('Escape')
        }
    })

    test('字段族内联输入行由控件自身承载命中区（≥24 高）', async ({ page }) => {
        await page.goto('/')

        const control = page.locator('#hit-target-p2 .caomei-input__control')
        await expect(control).toHaveCount(1)
        const box = await control.boundingBox()
        expect(box, '内联输入行应有可测量的几何').not.toBeNull()
        const { width = 0, height = 0 } = box ?? {}
        expect(
            Math.min(width, height),
            '普通 Input 根容器无 click-to-focus，控件自身须 ≥24 高',
        ).toBeGreaterThanOrEqual(HIT_BOX)

        // 视觉盒（外壳）不变：命中区来自控件盒填满外壳内容区，而不是放大外壳
        const shell = page.locator('#hit-target-p2 .caomei-input')
        const shellBox = await shell.boundingBox()
        const fieldHeight = await shell.evaluate((element) =>
            Number.parseFloat(getComputedStyle(element).getPropertyValue('--caomei-field-height')),
        )
        expect(shellBox?.height ?? 0, '外壳高度应保持既有单行契约（= --caomei-field-height）').toBeCloseTo(fieldHeight, 1)
    })
})

/**
 * Combobox 图标触发器：清除态同时出现 clear 与 trigger 两个 icon 目标。
 * 命中区 ≥24、中心距 ≥24（触发器侧 8px 起始间距），并保留输入框等价开面板路径。
 */
test.describe('Combobox 图标触发器命中区', () => {
    test('clear 与触发器的命中区 ≥24×24 且不重叠', async ({ page }) => {
        await page.goto('/')

        const selector = '#hit-p2-combobox .caomei-hit-target'
        // 用固定视觉盒上限锁定改动前形态（触发器 29.33×19.33 / clear 13.33×13.33），
        // 同时由共享助手断言 clear ↔ trigger 的 Chebyshev 中心距 ≥ 24。
        const count = await expectHitTargetGeometry(page, selector, 'Combobox clear + trigger', 20)
        expect(count, 'Combobox 清除态应有 clear 与 trigger 两个目标').toBe(2)
    })

    test('输入框与触发器都能打开面板（等价目标）', async ({ page }) => {
        await page.goto('/')

        const field = page.locator('#hit-p2-combobox .caomei-combobox')
        const input = field.locator('input')
        const panel = page.locator('.caomei-combobox__content')

        await input.click()
        await expect(panel).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(panel).toHaveCount(0)

        await field.locator('.caomei-combobox__icon').click()
        await expect(panel).toBeVisible()
    })
})

test.describe('P1 表单控件盒不可见命中区', () => {
    test('17 个表单控件盒目标的命中区 ≥24×24，且视觉盒不变', async ({ page }) => {
        await page.goto('/')

        const total = await page.locator('#hit-target-form .caomei-hit-target').count()
        expect(
            total,
            '受检目标总数不得低于下界（类被整体移除或夹具被删项时应失败，而非静默变绿）',
        ).toBeGreaterThanOrEqual(MIN_HIT_TARGETS_FORM)

        let counted = 0
        for (const family of P1_FAMILIES) {
            const count = await expectHitTargetGeometry(page, family.selector, family.label, family.visualBox)
            expect(
                count,
                `${family.label} 受检目标数 ${count} 不得低于下界 ${family.min}`,
            ).toBeGreaterThanOrEqual(family.min)
            counted += count
        }
        expect(counted, '分族计数须覆盖全部 P1 目标（防漏检 / 重复计数）').toBe(total)
    })

    test('P1 目标是「不可见扩展」：宿主短边仍 < 24px', async ({ page }) => {
        await page.goto('/')

        for (const family of P1_FAMILIES) {
            const shortSides = await page.locator(family.selector).evaluateAll((elements) =>
                elements.map((element) => {
                    const rect = element.getBoundingClientRect()
                    return Math.min(rect.width, rect.height)
                }))
            expect(shortSides.length, `${family.label} 未受检`).toBeGreaterThanOrEqual(family.min)
            for (const side of shortSides) {
                expect(
                    side,
                    `${family.label}：宿主短边 ${side.toFixed(2)}px 应 < ${HIT_BOX}px（命中区应是不可见扩展，而不是放大视觉盒）`,
                ).toBeLessThan(HIT_BOX)
            }
        }
    })
})

/**
 * DataTable 分组 / 行展开按钮的命中区（见 docs/design/governance/2026-12-05-phase55-registration.md 的 DataTable 命中区条目）。
 *
 * 分组夹具（`#hit-target-datatable`）同时开启多选与可折叠分组；行展开复用
 * `#data-display-motion` 的多选 + expander 表格。除 24×24 命中区外，另断言与最近选择框的
 * Chebyshev 中心距 ≥24，避免不可见 `::after` 压到选择框的命中区。
 */
test.describe('P2 DataTable 分组 / 行展开命中区', () => {
    test('分组与行展开按钮的命中区 ≥24×24，且不压到选择框', async ({ page }) => {
        await page.goto('/')

        const groupSelector = '#hit-target-datatable .caomei-data-table__row-group-toggle.caomei-hit-target'
        const expanderSelector = '#data-display-motion .caomei-data-table__row-expander.caomei-hit-target'

        const groupCount = await expectHitTargetGeometry(page, groupSelector, 'DataTable 分组切换', 18)
        expect(groupCount, '分组切换按钮受检数不得低于 2').toBeGreaterThanOrEqual(2)

        const expanderCount = await expectHitTargetGeometry(page, expanderSelector, 'DataTable 行展开', 18)
        expect(expanderCount, '行展开按钮受检数不得低于 3').toBeGreaterThanOrEqual(3)

        const distances = await page.evaluate(
            ({ groupSelector: groupSel, expanderSelector: expanderSel }) => {
                const center = (element: Element): [number, number] => {
                    const rect = element.getBoundingClientRect()
                    return [rect.left + rect.width / 2, rect.top + rect.height / 2]
                }
                const nearest = (targets: Element[], checkboxes: Element[]): number => {
                    let min = Number.POSITIVE_INFINITY
                    for (const target of targets) {
                        const targetCenter = center(target)
                        for (const checkbox of checkboxes) {
                            const checkboxCenter = center(checkbox)
                            const distance = Math.max(
                                Math.abs(targetCenter[0] - checkboxCenter[0]),
                                Math.abs(targetCenter[1] - checkboxCenter[1]),
                            )
                            if (distance < min) {
                                min = distance
                            }
                        }
                    }
                    return min
                }
                const groupTargets = [...document.querySelectorAll(groupSel)]
                const groupCheckboxes = [...document.querySelectorAll('#hit-target-datatable .caomei-data-table__select-cell .caomei-checkbox')]
                const expanderTargets = [...document.querySelectorAll(expanderSel)]
                const expanderCheckboxes = [...document.querySelectorAll('#data-display-motion .caomei-data-table__select-cell .caomei-checkbox')]
                return {
                    group: nearest(groupTargets, groupCheckboxes),
                    expander: nearest(expanderTargets, expanderCheckboxes),
                    groupCheckboxCount: groupCheckboxes.length,
                    expanderCheckboxCount: expanderCheckboxes.length,
                }
            },
            { groupSelector, expanderSelector },
        )

        expect(distances.groupCheckboxCount, '分组夹具应有可测量的选择框（防空集假通过）').toBeGreaterThan(0)
        expect(distances.expanderCheckboxCount, '行展开夹具应有可测量的选择框（防空集假通过）').toBeGreaterThan(0)
        expect(
            distances.group,
            `分组切换按钮与最近选择框中心距 ${distances.group.toFixed(2)}px 应 ≥ ${HIT_BOX}px`,
        ).toBeGreaterThanOrEqual(HIT_BOX)
        expect(
            distances.expander,
            `行展开按钮与最近选择框中心距 ${distances.expander.toFixed(2)}px 应 ≥ ${HIT_BOX}px`,
        ).toBeGreaterThanOrEqual(HIT_BOX)
    })
})
