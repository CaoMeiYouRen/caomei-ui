import { expect, test } from '@playwright/test'

/**
 * Collapsible 单面板折叠的真实浏览器回归。
 *
 * 覆盖：非受控点击开合、受控 `v-model:open` 与外部切换、禁用态、键盘 Enter / Space，
 * 以及收起时的卸载语义。判定落在可见性、`aria-expanded` 与夹具输出的模型值。
 */

const SECTION = '#collapsible'
const BASIC = `${SECTION} #collapsible-basic`
const BASIC_TRIGGER = `${BASIC} .caomei-collapsible__trigger`
const BASIC_CONTENT = `${BASIC} #collapsible-basic-content`
const CONTROLLED = `${SECTION} #collapsible-controlled`
const CONTROLLED_TRIGGER = `${CONTROLLED} .caomei-collapsible__trigger`
const CONTROLLED_CONTENT = `${CONTROLLED} #collapsible-controlled-content`
const DISABLED = `${SECTION} #collapsible-disabled`
const DISABLED_TRIGGER = `${DISABLED} .caomei-collapsible__trigger`
const OPEN_OUT = '#collapsible-open'
const UPDATES_OUT = '#collapsible-updates'

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(SECTION)).toBeVisible()
})

test('非受控点击开合并输出 aria-expanded', async ({ page }) => {
    const trigger = page.locator(BASIC_TRIGGER)
    const content = page.locator(BASIC_CONTENT)

    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(trigger.locator('.caomei-collapsible__chevron')).toHaveCount(1)
    await expect(content).toBeHidden()

    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(content).toBeVisible()
    await expect(content).toHaveText('非受控内容')

    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(content).toBeHidden()
})

test('受控 open 与外部按钮双向同步', async ({ page }) => {
    const trigger = page.locator(CONTROLLED_TRIGGER)
    const content = page.locator(CONTROLLED_CONTENT)
    const external = page.locator('#collapsible-external')

    await expect(page.locator(OPEN_OUT)).toHaveText('false')
    await expect(content).toBeHidden()

    await external.click()
    await expect(page.locator(OPEN_OUT)).toHaveText('true')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(content).toBeVisible()

    // 触发器点击只发 update:open，父级切换后状态跟随
    await trigger.click()
    await expect(page.locator(OPEN_OUT)).toHaveText('false')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(content).toBeHidden()
    expect(Number(await page.locator(UPDATES_OUT).innerText())).toBeGreaterThanOrEqual(1)
})

test('禁用态点击与键盘都不切换', async ({ page }) => {
    const trigger = page.locator(DISABLED_TRIGGER)
    const content = page.locator(`${DISABLED} #collapsible-disabled-content`)

    await expect(trigger).toBeDisabled()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await trigger.click({ force: true })
    await trigger.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')

    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(content).toBeHidden()
})

test('键盘 Enter / Space 切换开合', async ({ page }) => {
    const trigger = page.locator(BASIC_TRIGGER)
    const content = page.locator(BASIC_CONTENT)

    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(content).toBeVisible()

    await page.keyboard.press('Space')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(content).toBeHidden()
})

test.describe('收起动效', () => {
    test.use({ reducedMotion: 'no-preference' })

    test('淡出时长不短于高度动画，收起后内容卸载', async ({ page }) => {
        const trigger = page.locator(BASIC_TRIGGER)
        await trigger.click()
        await expect(page.locator(BASIC_CONTENT)).toBeVisible()

        await trigger.click()
        const content = page.locator(`${BASIC} .caomei-collapsible__content`)
        // 先等状态翻转再读声明值，避免固定等待与 200ms 卸载点竞态
        await expect(content).toHaveAttribute('data-state', 'closed')
        // Reka 的 Presence 命中任意一条 animationend 即卸载内容：短时长会让高度动画提前截断
        const durations = await content.evaluate((element) =>
            getComputedStyle(element).animationDuration.split(',').map((value) => Number.parseFloat(value)),
        )
        expect(durations.length).toBeGreaterThan(1)
        expect(durations.every((value) => value > 0), '动画时长不得退化为 0').toBe(true)
        expect(Math.min(...durations)).toBeCloseTo(Math.max(...durations), 3)

        await expect(page.locator(BASIC_CONTENT)).toHaveCount(0, { timeout: 2000 })
    })
})

test('收起时内容离开 DOM，根 label 授予 group 语义', async ({ page }) => {
    const basic = page.locator(BASIC)
    await expect(basic).toHaveAttribute('role', 'group')
    await expect(basic).toHaveAttribute('aria-label', '基础折叠')

    await expect(page.locator(BASIC_CONTENT)).toHaveCount(0)
    await page.locator(BASIC_TRIGGER).click()
    await expect(page.locator(BASIC_CONTENT)).toHaveCount(1)
    await page.locator(BASIC_TRIGGER).click()
    await expect(page.locator(BASIC_CONTENT)).toHaveCount(0)
})
