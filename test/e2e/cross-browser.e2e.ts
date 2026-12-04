import { expect, test, type Page } from '@playwright/test'

/**
 * 跨内核定向回归（Firefox / WebKit）。
 *
 * 只覆盖四条最容易暴露内核差异的路径，不重复 Chromium 常驻套件的全量断言：
 * 1. 浮层定位：Popover 面板落在视口内且与触发器同向；
 * 2. 表单键盘：Combobox 输入筛选、Enter 选中并回填；
 * 3. 移动手势：SwipeAction 指针序列展开行尾动作；
 * 4. 滚动锁：Dialog 打开锁 body、关闭复位且焦点归还。
 *
 * 入口见 `playwright.cross-browser.config.ts` 与 `test:e2e:firefox` / `test:e2e:webkit`。
 */

const POPOVER_SECTION = '#fv-popover'
const POPOVER_PANEL = '.caomei-popover__content'

const DIALOG_TRIGGER = '#dialog-open'
const DIALOG_CONTENT = '.caomei-dialog__content'

const COMBOBOX_INPUT = '#combobox-md input'
const COMBOBOX_PANEL = '.caomei-combobox__content'
const COMBOBOX_OPTION = `${COMBOBOX_PANEL} [role="option"]`

const SWIPE_SECTION = '#swipe-action'
const SWIPE_ROOT = '#swipe-action-basic'
const SWIPE_OPEN_OUT = '#swipe-action-open'
const SWIPE_SIDE_OUT = '#swipe-action-side'
const SWIPE_END_ACTION = '#swipe-action-end'

/** 在页面内派发完整的 pointerdown → pointermove → pointerup 序列（与 Chromium 用例同口径） */
async function swipe(page: Page, deltaX: number): Promise<void> {
    await page.evaluate((offsetX) => {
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
        document.dispatchEvent(event('pointermove', startX + offsetX, startY))
        document.dispatchEvent(event('pointerup', startX + offsetX, startY))
    }, deltaX)
}

/** 元素是否完整落在视口内（含 1px 容差） */
async function isInsideViewport(page: Page, selector: string): Promise<boolean> {
    return page.locator(selector).evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return rect.left >= -1
            && rect.top >= -1
            && rect.right <= window.innerWidth + 1
            && rect.bottom <= window.innerHeight + 1
    })
}

/** 面板与触发器是否按 floating-ui 的 `data-side` 相邻（含 2px 容差） */
async function isAnchoredTo(page: Page, triggerSelector: string, panelSelector: string): Promise<boolean> {
    const triggerBox = await page.locator(triggerSelector).boundingBox()
    const panelBox = await page.locator(panelSelector).boundingBox()
    if (!triggerBox || !panelBox) {
        return false
    }
    const side = await page.locator(panelSelector).getAttribute('data-side')
    switch (side) {
        case 'bottom':
            return panelBox.y >= triggerBox.y + triggerBox.height - 2
        case 'top':
            return panelBox.y + panelBox.height <= triggerBox.y + 2
        case 'right':
            return panelBox.x >= triggerBox.x + triggerBox.width - 2
        case 'left':
            return panelBox.x + panelBox.width <= triggerBox.x + 2
        default:
            return false
    }
}

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#app')).toBeVisible()
})

test.describe('跨内核定向回归', () => {
    test('Popover 面板落在视口内并与触发器相邻，可 Esc 关闭', async ({ page }) => {
        const trigger = page.locator(POPOVER_SECTION).locator('.caomei-popover__trigger')
        await trigger.scrollIntoViewIfNeeded()
        await trigger.click()

        await expect(page.locator(POPOVER_PANEL)).toBeVisible()
        expect(await isInsideViewport(page, POPOVER_PANEL), 'Popover 面板应完整落在视口内').toBe(true)
        expect(await isAnchoredTo(page, `${POPOVER_SECTION} .caomei-popover__trigger`, POPOVER_PANEL), 'Popover 面板应与触发器相邻').toBe(true)

        await page.keyboard.press('Escape')
        await expect(page.locator(POPOVER_PANEL)).toHaveCount(0)
    })

    test('Combobox 输入筛选、Enter 选中并回填', async ({ page }) => {
        await page.locator(COMBOBOX_INPUT).scrollIntoViewIfNeeded()
        await page.locator(COMBOBOX_INPUT).click()
        await expect(page.locator(COMBOBOX_PANEL)).toBeVisible()

        await page.locator(COMBOBOX_INPUT).fill('浏览')
        await expect(page.locator(COMBOBOX_OPTION)).toHaveCount(1)
        await page.keyboard.press('Enter')

        await expect(page.locator(COMBOBOX_PANEL)).toHaveCount(0)
        await expect(page.locator(COMBOBOX_INPUT)).toHaveValue('按浏览量从高到低')
    })

    test('SwipeAction 指针序列展开行尾动作', async ({ page }) => {
        await expect(page.locator(SWIPE_SECTION)).toBeVisible()
        await expect(page.locator(SWIPE_OPEN_OUT)).toHaveText('false')

        await swipe(page, -80)

        await expect(page.locator(SWIPE_OPEN_OUT)).toHaveText('true')
        await expect(page.locator(SWIPE_SIDE_OUT)).toHaveText('end')
        await expect(page.locator(SWIPE_ROOT)).toHaveAttribute('data-open-side', 'end')
        await expect(page.locator(SWIPE_END_ACTION)).toBeVisible()
    })

    test('Dialog 锁定 body 滚动，关闭后复位并归还焦点', async ({ page }) => {
        const initialOverflow = await page.evaluate(() => document.body.style.overflow)
        expect(initialOverflow, '打开前不应处于滚动锁状态').not.toBe('hidden')

        await page.locator(DIALOG_TRIGGER).click()
        await expect(page.locator(DIALOG_CONTENT)).toBeVisible()

        await expect.poll(
            () => page.evaluate(() => document.body.style.overflow),
            { message: 'Dialog 打开后应锁定 body 滚动' },
        ).toBe('hidden')

        await page.keyboard.press('Escape')
        await expect(page.locator(DIALOG_CONTENT)).toHaveCount(0)

        await expect.poll(
            () => page.evaluate(() => document.body.style.overflow),
            { message: 'Dialog 关闭后应复位 body 滚动锁' },
        ).toBe(initialOverflow)
        await expect(page.locator(DIALOG_TRIGGER)).toBeFocused()
    })
})
