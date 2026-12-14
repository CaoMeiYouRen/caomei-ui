import { expect, test as base } from '@playwright/test'

/**
 * NavigationMenu 导航菜单的真实浏览器回归。
 *
 * 判别口径：
 * 1. 点击与悬停都能展开，点击外部关闭；
 * 2. 打开态可切换到另一组菜单；
 * 3. `ArrowDown` 进入首个链接，`Esc` 关闭并把焦点还给触发器；
 * 4. 面板完整落在视口内（不被 overflow 裁切）；
 * 5. 页面无 console error。
 */

const NAV = '#navigation-menu'
const TRIGGER = `${NAV} .caomei-navigation-menu__trigger`
const PANEL = `${NAV} .caomei-navigation-menu__content`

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

test('面板对齐激活触发器，指针斜向移入面板不切换或关闭', async ({ page }) => {
    const trigger = page.locator(TRIGGER).first()
    await trigger.scrollIntoViewIfNeeded()
    await trigger.hover()
    const panel = page.locator(PANEL).first()
    await expect(panel).toBeVisible()
    const triggers = page.locator(TRIGGER)
    const listLayout = await page.locator(`${NAV} .caomei-navigation-menu__list`).evaluate((element) => {
        const style = getComputedStyle(element)
        return { display: style.display, direction: style.flexDirection }
    })
    expect(listLayout.display, '导航条列表应实际应用 flex（非裸列表）').toBe('flex')
    expect(listLayout.direction).toBe('row')
    const triggerTops = await triggers.evaluateAll((elements) => elements.map((element) => Math.round(element.getBoundingClientRect().top)))
    const triggerLefts = await triggers.evaluateAll((elements) => elements.map((element) => Math.round(element.getBoundingClientRect().left)))
    expect(new Set(triggerTops).size, '触发器应在同一行').toBe(1)
    expect(new Set(triggerLefts).size, '触发器应横向排布').toBeGreaterThan(1)
    await expect(triggers.nth(0), '首个触发器应展开').toHaveAttribute('aria-expanded', 'true')
    await expect(triggers.nth(1), '第二个触发器不应展开').toHaveAttribute('aria-expanded', 'false')

    const layout = await page.evaluate((nav) => {
        const root = document.querySelector(nav)
        if (!root) {
            throw new Error('缺少导航菜单')
        }
        const triggerEl = root.querySelector('.caomei-navigation-menu__trigger')
        const viewport = root.querySelector('.caomei-navigation-menu__viewport')
        if (!triggerEl || !viewport) {
            throw new Error('缺少触发器或视口')
        }
        const triggerRect = triggerEl.getBoundingClientRect()
        const viewportRect = viewport.getBoundingClientRect()
        return {
            triggerLeft: triggerRect.left,
            triggerBottom: triggerRect.bottom,
            viewportLeft: viewportRect.left,
            viewportTop: viewportRect.top,
        }
    }, NAV)

    expect(Math.abs(layout.viewportLeft - layout.triggerLeft), '面板应与激活触发器左缘对齐').toBeLessThanOrEqual(2)
    expect(layout.viewportTop, '面板应位于菜单下方').toBeGreaterThanOrEqual(layout.triggerBottom - 1)

    // 从触发器中心斜向移入面板首项：中途不经过其他触发器
    const triggerBox = await trigger.boundingBox()
    const linkBox = await panel.locator('.caomei-navigation-menu__link').first().boundingBox()
    expect(triggerBox, '触发器应有盒').not.toBeNull()
    expect(linkBox, '面板首项应有盒').not.toBeNull()
    if (triggerBox && linkBox) {
        await page.mouse.move(triggerBox.x + triggerBox.width / 2, triggerBox.y + triggerBox.height / 2)
        await page.mouse.move(linkBox.x + linkBox.width / 2, linkBox.y + linkBox.height / 2, { steps: 12 })
        await expect(panel, '移入面板后仍保持展开').toBeVisible()
        await expect(triggers.nth(0), '移入面板后首个触发器保持展开').toHaveAttribute('aria-expanded', 'true')
        await expect(triggers.nth(1), '移入面板不应切到第二个触发器').toHaveAttribute('aria-expanded', 'false')
        await expect(panel, '面板仍应是首个菜单的内容').toContainText('快速上手')
    }
})

test('点击展开、点击外部关闭', async ({ page }) => {
    await page.locator(NAV).scrollIntoViewIfNeeded()
    await page.locator(TRIGGER).first().click()
    await expect(page.locator(PANEL)).toBeVisible()
    await expect(page.locator(PANEL)).toContainText('快速上手')

    await page.locator('body').click({ position: { x: 4, y: 4 } })
    await expect(page.locator(PANEL)).toBeHidden()
})

test('悬停展开', async ({ page }) => {
    await page.locator(NAV).scrollIntoViewIfNeeded()
    await page.locator(TRIGGER).first().hover()
    await expect(page.locator(PANEL)).toBeVisible({ timeout: 3000 })
})

test('打开态切换到另一组菜单', async ({ page }) => {
    await page.locator(NAV).scrollIntoViewIfNeeded()
    await page.locator(TRIGGER).first().click()
    await expect(page.locator(PANEL)).toContainText('快速上手')

    await page.locator(TRIGGER).nth(1).click()
    await expect(page.locator(PANEL)).toContainText('最新文章')
})

test('ArrowDown 进入首个链接，Esc 关闭并归还焦点', async ({ page }) => {
    await page.locator(NAV).scrollIntoViewIfNeeded()
    const first = page.locator(TRIGGER).first()
    await first.click()
    await expect(page.locator(PANEL)).toBeVisible()

    await page.keyboard.press('ArrowDown')
    await expect(page.locator(`${PANEL} .caomei-navigation-menu__link`).first()).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(page.locator(PANEL)).toBeHidden()
    await expect(first).toBeFocused()
})

test('面板完整落在视口内', async ({ page }) => {
    await page.locator(NAV).scrollIntoViewIfNeeded()
    await page.locator(TRIGGER).first().click()
    const panel = page.locator(PANEL)
    await expect(panel).toBeVisible()

    const geometry = await panel.evaluate((node) => {
        const rect = node.getBoundingClientRect()
        const viewport = node.closest('.caomei-navigation-menu__viewport')
        const viewportRect = viewport?.getBoundingClientRect()
        const viewportStyle = viewport ? getComputedStyle(viewport) : null
        return {
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            inside: viewportRect
                ? rect.left >= viewportRect.left - 1 && rect.right <= viewportRect.right + 1 && rect.top >= viewportRect.top - 1 && rect.bottom <= viewportRect.bottom + 1
                : false,
            viewportShadow: viewportStyle?.boxShadow ?? 'none',
            viewportBorder: viewportStyle?.borderTopWidth ?? '0px',
        }
    })
    expect(geometry.width).toBeGreaterThan(0)
    expect(geometry.height).toBeGreaterThan(0)
    expect(geometry.inside).toBe(true)
    // 描边与阴影落在 viewport，且不因自身 overflow 被裁掉
    expect(geometry.viewportShadow).not.toBe('none')
    expect(geometry.viewportBorder).toBe('1px')
})
