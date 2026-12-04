#!/usr/bin/env node
/**
 * probe-demo-preview：单 Demo 抽屉预览的一次性探针。
 *
 * 验证面：组件页注入按钮、iframe src 参数、四档宽度、未知 demo 错误、跨页重新注入。
 *
 * 用法（需先 `pnpm docs:build` 并启动 `pnpm docs:preview --port 4173`）：
 *   BASE_URL=http://127.0.0.1:4173 node scripts/docs/probe-demo-preview.mjs
 */
import { chromium } from '@playwright/test'

const BASE_URL = process.env.BASE_URL ?? 'http://127.0.0.1:4173'
const PAGE = '/components/col'

function assert(condition, message) {
    if (!condition) {
        throw new Error(`[probe-demo-preview] ${message}`)
    }
}

const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage', '--no-zygote'] })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })

try {
    await page.goto(`${BASE_URL}${PAGE}`, { waitUntil: 'networkidle' })
    const triggers = page.locator('[data-demo-device-preview]')
    assert(await triggers.count() >= 1, '组件页应注入至少一个预览按钮')

    await triggers.first().click()
    const frame = page.locator('.demo-device-preview__frame')
    await frame.waitFor({ state: 'visible' })
    const src = await frame.getAttribute('src')
    assert(src?.includes('/preview?demo='), `iframe src 缺少 /preview?demo=：${src}`)
    assert(src.includes('lang=zh-CN'), `iframe src 缺少 lang：${src}`)

    const widths = [['手机 390', 390, true, true], ['平板 768', 768, true, true], ['小桌面 1024', 1024, true, false], ['桌面 1280', 1280, false, false]]
    for (const [label, width, match1024, match768] of widths) {
        await page.getByRole('button', { name: label }).click()
        const actual = await frame.evaluate((element) => element.getBoundingClientRect().width)
        assert(Math.abs(actual - width) <= 1, `${label} 宽度应为 ${width}，实际 ${actual}`)
        await page.waitForTimeout(250)
        const demoFrame = page.frames().find((item) => item.url().includes('/preview'))
        assert(demoFrame, `${label} 未找到预览 iframe`)
        const media = await demoFrame.evaluate(() => ({
            match1024: window.matchMedia('(width <= 1024px)').matches,
            match768: window.matchMedia('(width <= 768px)').matches,
        }))
        assert(media.match1024 === match1024, `${label} 的 <=1024 断点应为 ${match1024}，实际 ${media.match1024}`)
        assert(media.match768 === match768, `${label} 的 <=768 断点应为 ${match768}，实际 ${media.match768}`)
    }

    await page.goto(`${BASE_URL}/preview?demo=examples/not-exist.vue`, { waitUntil: 'networkidle' })
    await page.waitForSelector('[role="alert"]')
    const alertText = await page.locator('[role="alert"]').textContent()
    assert(alertText?.includes('注册表中找不到'), `未知 demo 应显示可读错误，实际 ${alertText}`)

    await page.goto(`${BASE_URL}/components/button`, { waitUntil: 'networkidle' })
    assert(await page.locator('[data-demo-device-preview]').count() >= 1, '跨页后应重新注入按钮')

    console.info('[probe-demo-preview] OK：按钮注入 / 参数 / 四档宽度与断点 / 错误态 / 跨页均通过')
} finally {
    await browser.close()
}
