import { expect, test, type Page } from '@playwright/test'

/**
 * SwipeAction 真实浏览器回归。
 *
 * 覆盖：左 / 右滑展开、阈值回弹、pointercancel 取消、键盘聚焦展开与动作点击；
 * 320 / 390 两档视口分别验证可见性与可操作性。
 */

const SECTION = '#swipe-action'
const ROOT = '#swipe-action-basic'
const OPEN_OUT = '#swipe-action-open'
const SIDE_OUT = '#swipe-action-side'
const ACTION_OUT = '#swipe-action-action'
const INNER = '#swipe-action-inner'
const INNER_COUNT = '#swipe-action-inner-count'

const START_ACTION = '#swipe-action-start'
const END_ACTION = '#swipe-action-end'

/** 在页面内派发完整的 pointerdown → pointermove → pointerup / pointercancel 序列 */
async function swipe(page: Page, deltaX: number, deltaY = 0, cancel = false): Promise<void> {
    await page.evaluate(({ deltaX: offsetX, deltaY: offsetY, cancel: shouldCancel }) => {
        const root = document.querySelector('#swipe-action-basic')
        if (!(root instanceof HTMLElement)) {
            throw new Error('缺少 SwipeAction 夹具')
        }
        const startX = 220
        const startY = 200
        const event = (type: string, x: number, y: number): PointerEvent => new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId: 1,
            pointerType: 'touch',
            clientX: x,
            clientY: y,
            button: 0,
        })
        root.dispatchEvent(event('pointerdown', startX, startY))
        document.dispatchEvent(event('pointermove', startX + offsetX, startY + offsetY))
        document.dispatchEvent(event(shouldCancel ? 'pointercancel' : 'pointerup', startX + offsetX, startY + offsetY))
    }, { deltaX, deltaY, cancel })
}

/**
 * 滑动结束后的 350ms 内组件会抑制补发的 click（避免桌面端「滑开即弹回」）。
 * 测试点击内容收起前先越过该窗口，避免用例依赖点击耗时。
 */
async function closeByContentClick(page: Page): Promise<void> {
    await page.waitForTimeout(400)
    await page.locator(`${ROOT} .caomei-swipe-action__content`).click()
}

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(SECTION)).toBeVisible()
})

test('左滑展开行尾动作，右滑展开行首动作', async ({ page }) => {
    await expect(page.locator(OPEN_OUT)).toHaveText('false')

    await swipe(page, -80)
    await expect(page.locator(OPEN_OUT)).toHaveText('true')
    await expect(page.locator(SIDE_OUT)).toHaveText('end')
    await expect(page.locator(ROOT)).toHaveAttribute('data-open-side', 'end')

    // 点击内容收起后再右滑
    await closeByContentClick(page)
    await expect(page.locator(OPEN_OUT)).toHaveText('false')

    await swipe(page, 80)
    await expect(page.locator(OPEN_OUT)).toHaveText('true')
    await expect(page.locator(SIDE_OUT)).toHaveText('start')
    await expect(page.locator(ROOT)).toHaveAttribute('data-open-side', 'start')
    await expect(page.locator(START_ACTION)).toBeVisible()
})

test('未达阈值回弹，不改变开合', async ({ page }) => {
    await swipe(page, -20)
    await expect(page.locator(OPEN_OUT)).toHaveText('false')
    await expect(page.locator(SIDE_OUT)).toHaveText('')
    await expect(page.locator(ROOT)).not.toHaveAttribute('data-open-side', 'end')
})

test('pointercancel 取消并回弹', async ({ page }) => {
    await swipe(page, -80, 0, true)
    await expect(page.locator(OPEN_OUT)).toHaveText('false')
    await expect(page.locator(SIDE_OUT)).toHaveText('')
})

test('键盘聚焦动作按钮时展开，点击动作抛事件并收起', async ({ page }) => {
    await page.locator(END_ACTION).focus()
    await expect(page.locator(OPEN_OUT)).toHaveText('true')
    await expect(page.locator(SIDE_OUT)).toHaveText('end')

    await page.locator(END_ACTION).click()
    await expect(page.locator(ACTION_OUT)).toHaveText('end')
    await expect(page.locator(OPEN_OUT)).toHaveText('false')
})

test('内容区块内的真实按钮不被指针捕获吞掉', async ({ page }) => {
    await page.locator(INNER).click()
    await expect(page.locator(INNER_COUNT)).toHaveText('1')

    // 展开再点内容收起，回到关闭态后行内按钮仍可点击
    await swipe(page, -80)
    await expect(page.locator(OPEN_OUT)).toHaveText('true')
    await closeByContentClick(page)
    await expect(page.locator(OPEN_OUT)).toHaveText('false')

    await page.locator(INNER).click()
    await expect(page.locator(INNER_COUNT)).toHaveText('2')
})

/**
 * 受控动画回归（M3-1 审计结论）。
 *
 * 常规动效下，受控收起必须存在 `transform` 过渡并在中间帧插值，而不是瞬间跳回；
 * `prefers-reduced-motion: reduce` 下按设计关闭（`transition: none`）。
 */
test.describe('受控动画', () => {
    test.use({ reducedMotion: 'no-preference' })

    test('常规动效下收起存在 transform 过渡且中间帧插值', async ({ page }) => {
        await swipe(page, -80)
        await expect(page.locator(OPEN_OUT)).toHaveText('true')

        const transition = await page.locator(`${ROOT} .caomei-swipe-action__content`).evaluate((element) => {
            const style = getComputedStyle(element)
            return { property: style.transitionProperty, duration: style.transitionDuration }
        })
        expect(transition.property, '受控收起应过渡 transform').toContain('transform')
        expect(Number.parseFloat(transition.duration), '过渡时长应大于 0').toBeGreaterThan(0)

        // 拖动结束后的 click 抑制窗口为 350ms；等它结束后再触发受控收起。
        await page.waitForTimeout(400)
        const samples = await page.evaluate(async () => {
            const content = document.querySelector<HTMLElement>('#swipe-action-basic .caomei-swipe-action__content')
            if (!content) {
                throw new Error('缺少 SwipeAction 内容层')
            }
            const translateX = (): number => {
                const transform = getComputedStyle(content).transform
                if (transform === 'none') {
                    return 0
                }
                const values = (/matrix3?d?\(([^)]+)\)/.exec(transform))?.[1].split(',').map(Number) ?? []
                return values.length === 16 ? values[12] ?? 0 : values[4] ?? 0
            }
            const start = translateX()
            content.click()
            const first = translateX()
            await new Promise<void>((resolve) => {
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        resolve()
                    })
                })
            })
            const middle = translateX()
            await new Promise((resolve) => setTimeout(resolve, 200))
            const end = translateX()
            return { start, first, middle, end }
        })

        expect(samples.start, '展开态应有负向位移').toBeLessThan(-40)
        expect(samples.middle, '中间帧应离开起点').toBeGreaterThan(samples.first + 2)
        expect(samples.middle, '中间帧不应已经到底').toBeLessThan(samples.end - 2)
        expect(samples.end, '过渡结束应回到原位').toBeCloseTo(0, 0)
        await expect(page.locator(OPEN_OUT)).toHaveText('false')
    })
})

test.describe('受控动画（reduce）', () => {
    test.use({ reducedMotion: 'reduce' })

    test('减弱动态效果下按设计关闭过渡', async ({ page }) => {
        await swipe(page, -80)
        await expect(page.locator(OPEN_OUT)).toHaveText('true')

        const transition = await page.locator(`${ROOT} .caomei-swipe-action__content`).evaluate((element) => {
            const style = getComputedStyle(element)
            return { property: style.transitionProperty, duration: style.transitionDuration }
        })
        expect(transition.property, 'reduce 下应显式关闭过渡').toBe('none')
        expect(Number.parseFloat(transition.duration), 'reduce 下时长应为 0').toBe(0)
    })
})

test('320 / 390 档：滑动与动作按钮均可操作', async ({ page }) => {
    for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
        await page.goto('/')
        await expect(page.locator(SECTION)).toBeVisible()

        await swipe(page, -80)
        await expect(page.locator(OPEN_OUT), `${width} 档应展开行尾动作`).toHaveText('true')
        await expect(page.locator(END_ACTION), `${width} 档动作按钮应可见`).toBeVisible()

        const box = await page.locator(END_ACTION).boundingBox()
        expect(box?.width ?? 0, `${width} 档动作按钮命中宽`).toBeGreaterThanOrEqual(44)
        expect(box?.height ?? 0, `${width} 档动作按钮命中高`).toBeGreaterThanOrEqual(44)

        await page.locator(END_ACTION).click()
        await expect(page.locator(ACTION_OUT)).toHaveText('end')
        await expect(page.locator(OPEN_OUT)).toHaveText('false')
    }
})
