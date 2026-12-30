import { expect, test } from '@playwright/test'

/**
 * 表单组合层的提交与错误态（见 docs/design/governance/2026-11-04-phase27-m2-2-form-docs-and-counts.md）。
 *
 * 夹具见 `test/e2e/fixtures/app.vue` 的 `#form` section；`CaomeiForm` 恒 `preventDefault()`，
 * 由 `onSubmitForm` 记录提交结果，因此断言落在 `#form-submitted` 与错误的 `aria-*` 上。
 */

test.describe('表单编排', () => {
    test('空名称提交展示错误态并标记 aria-invalid', async ({ page }) => {
        await page.goto('/')

        const input = page.locator('#form .caomei-input input')
        await expect(page.locator('#form-submitted')).toHaveText('未提交')

        await page.locator('#form button[type="submit"]').click()

        const error = page.locator('#form .caomei-form-item__error')
        await expect(error).toBeVisible()
        await expect(error).toHaveAttribute('role', 'alert')
        await expect(error).toHaveText('名称不能为空')
        await expect(input).toHaveAttribute('aria-invalid', 'true')

        const describedBy = await input.getAttribute('aria-describedby')
        const describedIds = describedBy?.split(' ') ?? []
        expect(describedIds).toHaveLength(2)
        await expect(page.locator(`#${describedIds[0]}`)).toHaveText('请输入名称')
        await expect(page.locator(`#${describedIds[1]}`)).toHaveText('名称不能为空')
        await expect(page.locator('#form-submitted')).toHaveText('已提交：（空）')
    })

    test('补全名称后提交无错误态，提交结果包含名称', async ({ page }) => {
        await page.goto('/')

        const input = page.locator('#form .caomei-input input')
        await input.fill('草梅')
        await page.locator('#form button[type="submit"]').click()

        await expect(page.locator('#form .caomei-form-item__error')).toHaveCount(0)
        await expect(input).not.toHaveAttribute('aria-invalid')
        await expect(page.locator('#form-submitted')).toHaveText('已提交：草梅')
    })

    test('点击 FormItem 标签聚焦可见 Select 触发器而非隐藏原生 select', async ({ page }) => {
        await page.goto('/')

        const item = page.locator('#form .caomei-form-item').filter({
            has: page.locator('.caomei-form-item__label', { hasText: '水果' }),
        })
        const label = item.locator('.caomei-form-item__label')
        const trigger = item.locator('button[role="combobox"]')
        const nativeSelect = item.locator('select[name="fruit"]')

        await expect(trigger).toBeVisible()
        await expect(nativeSelect).toHaveAttribute('aria-hidden', 'true')

        await label.click()

        await expect(trigger).toBeFocused()
        await expect(nativeSelect).not.toBeFocused()
    })

    test('组型字段与 Switch 的可访问名、描述引用接线', async ({ page }) => {
        await page.goto('/')

        const group = page.locator('#form .caomei-checkbox-group')
        const groupLabelledBy = await group.getAttribute('aria-labelledby')
        const groupDescribedBy = await group.getAttribute('aria-describedby')
        await expect(page.locator(`#${groupLabelledBy}`)).toHaveText('角色')
        await expect(page.locator(`#${groupDescribedBy}`)).toHaveText('组型控件用 aria-labelledby')

        const switchControl = page.locator('#form [role="switch"]')
        const switchLabelledBy = await switchControl.getAttribute('aria-labelledby')
        const switchDescribedBy = await switchControl.getAttribute('aria-describedby')
        await expect(page.locator(`#${switchLabelledBy}`)).toHaveText('通知')
        await expect(page.locator(`#${switchDescribedBy}`)).toHaveText('Switch 没有校验状态通道')
        await expect(switchControl).not.toHaveAttribute('aria-invalid')

        const select = page.locator('#form .caomei-select')
        const selectLabelledBy = await select.getAttribute('aria-labelledby')
        await expect(page.locator(`#${selectLabelledBy}`)).toHaveText('水果')
    })
})

/**
 * 内建校验（`validate` / `errors`）的真实浏览器路径，夹具见 `#form-builtin`。
 *
 * 覆盖单测无法取证的浏览器行为：提交被拦下时焦点落到首个无效字段、
 * 服务端错误回填后再次输入即让位。
 */
test.describe('内建校验', () => {
    test('必填未通过时阻止提交并聚焦首个无效字段', async ({ page }) => {
        await page.goto('/')

        await expect(page.locator('#form-builtin-log')).toHaveText('未提交')
        await page.locator('#form-builtin button[type="submit"]').click()

        await expect(page.locator('#form-builtin-log')).toHaveText('未提交')

        const error = page.locator('#form-builtin .caomei-form-item__error')
        await expect(error).toHaveCount(1)
        await expect(error).toHaveAttribute('role', 'alert')
        await expect(error).toHaveText('名称不能为空')

        const input = page.locator('#form-builtin .caomei-input input').first()
        await expect(input).toBeFocused()
        await expect(input).toHaveAttribute('aria-invalid', 'true')

        // hint 与 error 都在 aria-describedby 内，且各自可解析
        const describedBy = await input.getAttribute('aria-describedby')
        const describedIds = describedBy?.split(' ') ?? []
        expect(describedIds).toHaveLength(2)
        await expect(page.locator(`#${describedIds[0]}`)).toHaveText('必填；提交时校验')
        await expect(page.locator(`#${describedIds[1]}`)).toHaveText('名称不能为空')
    })

    test('校验通过后提交，服务端错误在再次输入时让位', async ({ page }) => {
        await page.goto('/')

        await page.locator('#form-builtin .caomei-input input').first().fill('草梅')
        await page.locator('#form-builtin button[type="submit"]').click()

        await expect(page.locator('#form-builtin-log')).toHaveText('已提交：草梅')

        const emailError = page.locator('#form-builtin .caomei-form-item__error')
        await expect(emailError).toHaveCount(1)
        await expect(emailError).toHaveText('邮箱已被占用')

        const emailInput = page.locator('#form-builtin .caomei-input input').nth(1)
        await emailInput.fill('a@b.c')
        await expect(page.locator('#form-builtin .caomei-form-item__error')).toHaveCount(0)
    })
})

/**
 * 纵向节奏覆盖契约：分组钩子 / 历史钩子均在子树内生效。
 *
 * 回归背景：下游在 1.8.0 前用「统一 gap + 选择器级负 margin」回拉消息间距；1.8.0 拆出
 * `--caomei-form-item-label-gap` / `--caomei-form-item-message-gap` 后，旧负 margin 直接覆盖组件
 * `margin` 简写中的 `margin-top`，导致错误态高度偏移。此处锁定回退链与子树覆盖语义。
 */
test.describe('纵向节奏覆盖契约', () => {
    test('祖先设置历史钩子与分组钩子可分别控制标签 / 消息间距', async ({ page }) => {
        await page.goto('/')
        const form = page.locator('#form .fixture-form')
        const item = page.locator('#form .caomei-form-item').first()
        const label = item.locator('.caomei-form-item__label')
        const hint = item.locator('.caomei-form-item__hint')
        const margins = async () => ({
            labelBottom: await label.evaluate((element) => getComputedStyle(element).marginBottom),
            hintTop: await hint.evaluate((element) => getComputedStyle(element).marginTop),
        })

        expect(await margins()).toEqual({ labelBottom: '4px', hintTop: '4px' })

        await form.evaluate((element) => {
            ;(element as HTMLElement).style.setProperty('--caomei-form-item-gap', '10px')
        })
        await expect.poll(async () => (await margins()).labelBottom).toBe('10px')
        expect((await margins()).hintTop).toBe('10px')

        await form.evaluate((element) => {
            ;(element as HTMLElement).style.setProperty('--caomei-form-item-message-gap', '3px')
        })
        await expect.poll(async () => (await margins()).hintTop).toBe('3px')
        expect((await margins()).labelBottom).toBe('10px')

        await form.evaluate((element) => {
            ;(element as HTMLElement).style.setProperty('--caomei-form-item-label-gap', '2px')
        })
        await expect.poll(async () => (await margins()).labelBottom).toBe('2px')
        expect((await margins()).hintTop).toBe('3px')

        await form.evaluate((element) => {
            const style = (element as HTMLElement).style
            style.removeProperty('--caomei-form-item-gap')
            style.removeProperty('--caomei-form-item-label-gap')
            style.removeProperty('--caomei-form-item-message-gap')
        })
        await expect.poll(async () => (await margins()).labelBottom).toBe('4px')
        expect((await margins()).hintTop).toBe('4px')
    })
})
