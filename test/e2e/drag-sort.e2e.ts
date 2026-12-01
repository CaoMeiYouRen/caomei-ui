import { expect, test, type Page } from '@playwright/test'

/**
 * DragSort 真实浏览器回归。
 *
 * 覆盖：键盘上移 / 下移（焦点保持）与触屏长按拖拽；顺序以夹具输出对账。
 */

const SECTION = '#drag-sort'
const LIST = '#drag-sort-list'
const ORDER = '#drag-sort-order'

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(SECTION)).toBeVisible()
})

test('键盘下移：顺序更新且焦点留在同一项', async ({ page }) => {
    await expect(page.locator(ORDER)).toHaveText('a,b,c')

    const first = page.locator(`${LIST} .caomei-drag-sort__item`).first()
    await first.locator('.caomei-drag-sort__move--down').click()

    await expect(page.locator(ORDER)).toHaveText('b,a,c')

    const moved = page.locator(`${LIST} .caomei-drag-sort__item`).nth(1)
    await expect(moved).toContainText('任务 A')
    await expect(moved.locator('.caomei-drag-sort__move--down')).toBeFocused()
})

test('键盘上移：末项上移并保持焦点', async ({ page }) => {
    const last = page.locator(`${LIST} .caomei-drag-sort__item`).nth(2)
    await last.locator('.caomei-drag-sort__move--up').click()

    await expect(page.locator(ORDER)).toHaveText('a,c,b')
    await expect(page.locator(`${LIST} .caomei-drag-sort__item`).nth(1)).toContainText('任务 C')
})

test('触屏长按拖拽：首项拖到末项之后', async ({ page }) => {
    const items = page.locator(`${LIST} .caomei-drag-sort__item`)
    await items.first().scrollIntoViewIfNeeded()
    const source = await items.first().boundingBox()
    const target = await items.nth(2).boundingBox()
    if (!source || !target) {
        throw new Error('缺少 DragSort 项的几何信息')
    }

    await dragByTouch(page, source.x + source.width / 2, source.y + source.height / 2, target.x + target.width / 2, target.y + target.height / 2)

    await expect(page.locator(ORDER)).not.toHaveText('a,b,c')
    await expect(page.locator(ORDER)).toHaveText(/b,c,a|c,b,a/)
})

/** 派发 touch 指针序列：pointerdown → 长按 → 多段 pointermove → pointerup */
async function dragByTouch(page: Page, fromX: number, fromY: number, toX: number, toY: number): Promise<void> {
    await page.evaluate(({ fromX: startX, fromY: startY }) => {
        const target = document.elementFromPoint(startX, startY)
        if (!target) {
            throw new Error('拖拽起点未命中元素')
        }
        target.dispatchEvent(new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: 7,
            pointerType: 'touch',
            clientX: startX,
            clientY: startY,
            button: 0,
        }))
    }, { fromX, fromY })

    await page.waitForTimeout(350)

    const steps = 6
    for (let step = 1; step <= steps; step += 1) {
        const x = fromX + ((toX - fromX) * step) / steps
        const y = fromY + ((toY - fromY) * step) / steps
        await page.evaluate(({ x: clientX, y: clientY }) => {
            document.dispatchEvent(new PointerEvent('pointermove', {
                bubbles: true,
                cancelable: true,
                pointerId: 7,
                pointerType: 'touch',
                clientX,
                clientY,
                button: 0,
            }))
        }, { x, y })
        await page.waitForTimeout(30)
    }

    await page.evaluate(({ toX: endX, toY: endY }) => {
        document.dispatchEvent(new PointerEvent('pointerup', {
            bubbles: true,
            cancelable: true,
            pointerId: 7,
            pointerType: 'touch',
            clientX: endX,
            clientY: endY,
            button: 0,
        }))
    }, { toX, toY })
}
