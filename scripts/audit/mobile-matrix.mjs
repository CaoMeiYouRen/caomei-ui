#!/usr/bin/env node
/**
 * 移动端矩阵三档排查：逐页检查文档站在 320 / 390 / 768 是否有页面横向溢出与元素裁切。
 *
 * 用法：
 *   pnpm exec vitepress dev docs --port 5206
 *   node scripts/audit/mobile-matrix.mjs http://localhost:5206
 *   node scripts/audit/mobile-matrix.mjs http://localhost:5206 --widths=360,375,414,1024 --components=nav-bar,tabbar
 *
 * 默认视口 320 / 390 / 768 覆盖移动端 9 个成员；`--widths` 换视口档（用于
 * 360 / 375 / 414 代表分辨率与桌面 ≥1024 补测），`--components` 换页面集合。
 * 空集合 / 非法宽度属于用法错误：直接报错并 exit 1，避免「零检查仍报 OK」的假绿。
 * 退出码：任一页出现页面横向溢出 / 裁切即 1。
 */
import { isDirectExecution } from '../shared/cli.mjs'

const DEFAULT_COMPONENTS = ['action-sheet', 'drag-sort', 'nav-bar', 'notice-bar', 'pinch-zoom', 'pull-refresh', 'search-bar', 'swipe-action', 'tabbar']
const DEFAULT_WIDTHS = [320, 390, 768]

/** 解析 `--key=value` 形式的命令行开关。 */
export function parseFlags(argv) {
    return Object.fromEntries(
        argv
            .filter((arg) => arg.startsWith('--'))
            .map((arg) => {
                const [key, value = ''] = arg.replace(/^--/, '').split('=')
                return [key, value]
            }),
    )
}

/** 逗号分隔列表；空项丢弃。 */
export function splitList(value) {
    return value.split(',').map((item) => item.trim()).filter(Boolean)
}

/**
 * 由命令行参数推导本轮计划（视口 + 页面集合），非法输入抛出可直接展示的错误。
 *
 * @param {string[]} argv `process.argv.slice(2)`
 * @returns {{ base: string, widths: number[], components: string[] }}
 */
export function resolveRunPlan(argv) {
    const flags = parseFlags(argv)
    const components = flags.components ? splitList(flags.components) : DEFAULT_COMPONENTS
    const widths = flags.widths ? splitList(flags.widths).map(Number) : DEFAULT_WIDTHS
    if (components.length === 0) {
        throw new Error('--components 为空：至少需要一个页面名')
    }
    if (widths.length === 0) {
        throw new Error('--widths 为空：至少需要一个视口宽度')
    }
    if (!widths.every((width) => Number.isFinite(width) && width > 0)) {
        throw new Error(`--widths 含非法宽度：${widths.join(',')}`)
    }
    const base = argv.find((arg) => !arg.startsWith('--')) ?? 'http://localhost:5206'
    return { base, widths, components }
}

/**
 * 仅供无障碍读取的视觉隐藏元素（sr-only / visually-hidden）不算裁切。
 * 须同时满足「类名即视觉隐藏」与「几何被压成点 / 被 clip 裁到不可见」，
 * 避免把 1×1 的真实内容盒误判为 sr-only。
 *
 * 命名契约：视觉隐藏类名须以 `visually-hidden` / `sr-only` 作为独立 BEM 段
 * （`sr-only`、`*__visually-hidden`、`*--sr-only`）；其它命名的隐藏文本
 * （如 `*__title--hidden`）不会被识别，会按裁切报出——新增组件请遵守该契约。
 *
 * @param {{ className: string, clientWidth: number, clientHeight: number }} element DOM 元素（取盒尺寸）
 * @param {{ clipPath?: string, clip?: string }} style 计算样式（取裁剪属性）
 */
export function isScreenReaderOnly(element, style) {
    const named = String(element.className)
        .split(/\s+/)
        .some((token) => /(?:^|__|--)visually-hidden$/.test(token) || /(?:^|__|--)sr-only$/.test(token))
    if (!named) {
        return false
    }
    const clippedToPoint = style.clipPath === 'inset(50%)' || style.clip === 'rect(0px, 0px, 0px, 0px)'
    return clippedToPoint || (element.clientWidth <= 1 && element.clientHeight <= 1)
}

async function main() {
    let plan
    try {
        plan = resolveRunPlan(process.argv.slice(2))
    } catch (error) {
        console.error(`[mobile-matrix] ${error instanceof Error ? error.message : String(error)}`)
        console.error('用法：node scripts/audit/mobile-matrix.mjs <baseUrl> [--widths=320,390,768] [--components=nav-bar,tabbar]')
        process.exit(1)
    }

    // 动态 import：纯函数单测不应拉起 Playwright 运行时。
    const { chromium } = await import('@playwright/test')
    const browser = await chromium.launch({ args: ['--no-sandbox', '--no-zygote', '--disable-dev-shm-usage'] })
    const page = await browser.newPage()
    let failed = 0

    for (const width of plan.widths) {
        await page.setViewportSize({ width, height: 900 })
        for (const name of plan.components) {
            await page.goto(`${plan.base}/components/${name}`, { waitUntil: 'networkidle' })
            await page.waitForTimeout(300)
            const srOnly = isScreenReaderOnly.toString()
            const result = await page.evaluate((srOnlySource) => {
                // 谓词以源码注入：`page.evaluate` 的回调在页面上下文求值，取不到模块作用域。
                const isScreenReaderOnly = (element, style) => {
                    const check = new Function('element', 'style', `return (${srOnlySource})(element, style)`)
                    return check(element, style)
                }
                const doc = document.documentElement
                const inner = []
                let clipped = 0
                const elements = document.querySelectorAll('.vp-doc [class*="caomei-"]')
                for (const element of elements) {
                    const style = getComputedStyle(element)
                    if (style.display === 'none' || style.visibility === 'hidden') {
                        continue
                    }
                    if (element.scrollWidth > element.clientWidth + 1) {
                        inner.push(`${String(element.className).split(' ').filter((c) => c.startsWith('caomei-')).join(' ')}:${element.scrollWidth}/${element.clientWidth}`)
                    }
                    if ((style.overflowX === 'hidden' || style.overflowX === 'clip') && element.scrollWidth > element.clientWidth + 1 && !isScreenReaderOnly(element, style)) {
                        clipped += 1
                    }
                }
                return { overflow: doc.scrollWidth > doc.clientWidth, scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, inner, clipped, matched: elements.length }
            }, srOnly)
            // 零元素命中通常是页面名拼错或路由 404：按失败处理，避免「空页面 ok」的假绿。
            const noMatch = result.matched === 0
            if (result.overflow || result.clipped > 0 || noMatch) {
                failed += 1
            }
            let status = 'ok'
            if (noMatch) {
                status = 'NO_MATCH'
            } else if (result.overflow) {
                status = 'PAGE_OVERFLOW'
            }

            process.stdout.write(`${width}\t${name}\t${status}\t${result.scrollWidth}/${result.clientWidth}\tclipped=${result.clipped}\t${result.inner.slice(0, 3).join(', ')}\n`)
        }
    }

    await browser.close().catch(() => undefined)
    process.stdout.write(`${failed === 0 ? 'mobile-matrix: OK（无页面溢出 / 裁切）' : `mobile-matrix: ${failed} 处问题`}\n`)
    process.exit(failed === 0 ? 0 : 1)
}

if (isDirectExecution(import.meta.url)) {
    await main()
}
