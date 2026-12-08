#!/usr/bin/env node
/**
 * 移动端矩阵三档排查：逐页检查文档站在 320 / 390 / 768 是否有页面横向溢出与元素裁切。
 *
 * 用法：
 *   pnpm exec vitepress dev docs --port 5206
 *   node scripts/audit/mobile-matrix.mjs http://localhost:5206
 *
 * 退出码：任一页出现页面横向溢出 / 裁切即 1。
 */
import { chromium } from '@playwright/test'

const COMPONENTS = ['action-sheet', 'drag-sort', 'nav-bar', 'notice-bar', 'pinch-zoom', 'pull-refresh', 'search-bar', 'swipe-action', 'tabbar']
const WIDTHS = [320, 390, 768]

const base = process.argv[2] ?? 'http://localhost:5206'
const browser = await chromium.launch({ args: ['--no-sandbox', '--no-zygote', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
let failed = 0

for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 })
    for (const name of COMPONENTS) {
        await page.goto(`${base}/components/${name}`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(300)
        const result = await page.evaluate(() => {
            const doc = document.documentElement
            const inner = []
            let clipped = 0
            for (const element of document.querySelectorAll('.vp-doc [class*="caomei-"]')) {
                const style = getComputedStyle(element)
                if (style.display === 'none' || style.visibility === 'hidden') {
                    continue
                }
                if (element.scrollWidth > element.clientWidth + 1) {
                    inner.push(`${String(element.className).split(' ').filter((c) => c.startsWith('caomei-')).join(' ')}:${element.scrollWidth}/${element.clientWidth}`)
                }
                if ((style.overflowX === 'hidden' || style.overflowX === 'clip') && element.scrollWidth > element.clientWidth + 1) {
                    clipped += 1
                }
            }
            return { overflow: doc.scrollWidth > doc.clientWidth, scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, inner, clipped }
        })
        if (result.overflow || result.clipped > 0) {
            failed += 1
        }
        process.stdout.write(`${width}\t${name}\t${result.overflow ? 'PAGE_OVERFLOW' : 'ok'}\t${result.scrollWidth}/${result.clientWidth}\tclipped=${result.clipped}\t${result.inner.slice(0, 3).join(', ')}\n`)
    }
}

await browser.close().catch(() => undefined)
process.stdout.write(`${failed === 0 ? 'mobile-matrix: OK（无页面溢出 / 裁切）' : `mobile-matrix: ${failed} 处问题`}\n`)
process.exit(failed === 0 ? 0 : 1)
