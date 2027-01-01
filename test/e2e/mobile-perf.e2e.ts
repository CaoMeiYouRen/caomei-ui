import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { expect, test } from '@playwright/test'

/**
 * 移动端性能基线探针（可重复执行）。
 *
 * 口径：**夹具级烟测基线**，不是生产 RUM。目标是「同一环境下重复执行时读数稳定、超预算即失败」，
 * 用于拦住明显回退（包体膨胀、长列表脚本耗时、帧间隔异常），不代替真实设备采样。
 *
 * 运行：`pnpm build && pnpm check:mobile-perf`
 * 预算单一事实源：`scripts/release/mobile-perf-budget.json`
 */

interface PerfBudget {
    firstScreenMs: number
    longListAppendMs: number
    longListLayoutMs: number
    minFrames: number
    maxFrameGapMs: number
    bundleJsGzipKb: number
    bundleCssGzipKb: number
}

const ROOT = process.cwd()
const BUDGET = JSON.parse(readFileSync(join(ROOT, 'scripts/release/mobile-perf-budget.json'), 'utf8')) as PerfBudget
const DIST = join(ROOT, 'dist')

function collect(dir: string, files: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
        const path = join(dir, name)
        if (statSync(path).isDirectory()) {
            collect(path, files)
        } else {
            files.push(path)
        }
    }
    return files
}

function gzipKb(extension: string): number {
    const bytes = collect(DIST)
        .filter((path) => path.endsWith(`.${extension}`))
        .reduce((sum, path) => sum + gzipSync(readFileSync(path)).length, 0)
    return Math.round((bytes / 1024) * 10) / 10
}

test('移动端性能基线：首屏 / 长列表 / 动画帧 / 包体', async ({ page, browser }, testInfo) => {
    expect(existsSync(DIST), '缺少 dist：请先运行 pnpm build').toBe(true)

    await page.goto('/perf.html')
    await page.locator('.caomei-search-bar').waitFor({ state: 'visible' })

    const timing = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation').at(0) as PerformanceNavigationTiming | undefined
        const paint = performance.getEntriesByName('first-contentful-paint').at(0)
        return {
            domContentLoaded: navigation?.domContentLoadedEventEnd ?? null,
            firstContentfulPaint: paint?.startTime ?? null,
        }
    })
    const firstScreen = timing.firstContentfulPaint ?? timing.domContentLoaded
    expect(firstScreen, '缺少首屏计时（navigation / FCP 均为空）').not.toBeNull()

    const longList = await page.evaluate(() => {
        const host = document.createElement('div')
        host.setAttribute('data-perf-list', '')
        document.body.append(host)
        const start = performance.now()
        for (let index = 0; index < 500; index += 1) {
            const row = document.createElement('div')
            row.textContent = `任务 ${index}`
            row.style.padding = '8px 12px'
            host.append(row)
        }
        const afterAppend = performance.now()
        host.getBoundingClientRect()
        const afterLayout = performance.now()
        host.remove()
        return { append: afterAppend - start, layout: afterLayout - afterAppend }
    })

    const frames = await page.evaluate(() => new Promise<{ count: number, maxGap: number, duration: number }>((resolve) => {
        const element = document.createElement('div')
        element.style.cssText = 'width:48px;height:48px;background:var(--caomei-color-primary);transform:translateX(0)'
        document.body.append(element)
        const animation = element.animate(
            [{ transform: 'translateX(0)' }, { transform: 'translateX(300px)' }],
            { duration: 500, easing: 'linear' },
        )
        const start = performance.now()
        let count = 0
        let last = start
        let maxGap = 0
        const tick = (now: number): void => {
            count += 1
            maxGap = Math.max(maxGap, now - last)
            last = now
            if (now - start < 500) {
                requestAnimationFrame(tick)
                return
            }
            animation.cancel()
            element.remove()
            resolve({ count, maxGap, duration: now - start })
        }
        requestAnimationFrame(tick)
    }))

    const bundle = { js: gzipKb('js'), css: gzipKb('css') }
    const readings = {
        firstScreenMs: Math.round(firstScreen ?? 0),
        longListAppendMs: Math.round(longList.append),
        longListLayoutMs: Math.round(longList.layout),
        frames,
        bundle,
        environment: {
            project: testInfo.project.name,
            browser: browser.version(),
            viewport: page.viewportSize(),
            deviceScaleFactor: await page.evaluate(() => window.devicePixelRatio),
        },
    }
    console.info(`[mobile-perf] ${JSON.stringify(readings)}`)

    expect(readings.firstScreenMs, '首屏耗时超出预算').toBeLessThanOrEqual(BUDGET.firstScreenMs)
    expect(readings.longListAppendMs, '长列表追加耗时超出预算').toBeLessThanOrEqual(BUDGET.longListAppendMs)
    expect(readings.longListLayoutMs, '长列表布局耗时超出预算').toBeLessThanOrEqual(BUDGET.longListLayoutMs)
    expect(frames.count, '动画帧数量低于预算').toBeGreaterThanOrEqual(BUDGET.minFrames)
    expect(frames.maxGap, '最大帧间隔超出预算').toBeLessThanOrEqual(BUDGET.maxFrameGapMs)
    expect(bundle.js, 'JS 包体（gzip）超出预算').toBeLessThanOrEqual(BUDGET.bundleJsGzipKb)
    expect(bundle.css, 'CSS 包体（gzip）超出预算').toBeLessThanOrEqual(BUDGET.bundleCssGzipKb)
})
