import { expect, test } from '@playwright/test'

/**
 * DataTable 分页切换每页条数（真实 Chromium）：
 * 非受控分页下 `v-model:rows` 父级回写同值 rows 不应重复触发同一个 `page` 事件。
 */
test.describe('DataTable 每页条数切换', () => {
    test('父级回写 rows 后只触发一次 page 事件', async ({ page }) => {
        const errors: string[] = []
        page.on('console', (message) => {
            if (message.type() === 'error') {
                errors.push(`console.error: ${message.text()}`)
            }
        })
        page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
        await page.goto('/')

        const table = page.locator('#data-table-pagination-table')
        await expect(table).toBeVisible()
        await expect(page.locator('#data-table-pagination-rows')).toHaveText('2')
        await expect(page.locator('#data-table-pagination-pages')).toHaveText('')

        await table.locator('.caomei-paginator__rows-per-page .caomei-select').click()
        await page.getByRole('option', { name: '5', exact: true }).click()

        await expect(page.locator('#data-table-pagination-rows')).toHaveText('5')
        await expect(page.locator('#data-table-pagination-pages')).toHaveText('1/5/0/3')
        await expect(table.locator('.caomei-data-table__row')).toHaveCount(5)
        expect(errors, '页面不得产生 console error 或 pageerror').toEqual([])
    })
})
