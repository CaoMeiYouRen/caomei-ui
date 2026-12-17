#!/usr/bin/env node

/**
 * check-i18n-routing：校验文档站构建产物中的语言切换链接。
 *
 * 覆盖感知规则：已翻译页回切对应路由，未翻译页回退目标 locale 首页。
 * 该规则由 `docs/.vitepress/theme/composables/langs.ts`（经 Vite alias 覆盖默认主题）
 * 统一实现，桌面 / 平板 / 移动端三处菜单共用同一 composable，因此产物中同一语言的
 * 所有切换链接应完全一致——若别名静默失效，这里会因出现「回首页」链接而失败。
 *
 * 用法：node scripts/docs/check-i18n-routing.mjs（需先执行 docs:build）
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution } from '../shared/cli.mjs'

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const distRoot = join(projectRoot, 'docs/.vitepress/dist')

/**
 * 文档站语言切换的期望链接（相对 dist 的页面路径 + 菜单语言名 + 期望 href）。
 *
 * 维护契约：当某页新增 / 移除翻译时，需同步更新对应用例的 `expected`
 * （未翻译页 → `/en-US/`，已翻译页 → `/en-US/<route>`），否则守卫会按预期失败。
 */
export const ROUTING_CASES = [
    { page: 'components/locale.html', label: 'English', expected: '/en-US/components/locale', lang: 'en-US', reason: '已翻译页回切对应路由' },
    { page: 'components/button.html', label: 'English', expected: '/en-US/components/button', lang: 'en-US', reason: '已翻译页回切对应路由' },
    { page: 'design/components.html', label: 'English', expected: '/en-US/', lang: 'en-US', reason: '未翻译页回退 locale 首页' },
    { page: 'standards/development.html', label: 'English', expected: '/en-US/', lang: 'en-US', reason: '未翻译页回退 locale 首页' },
    { page: 'plan/todo.html', label: 'English', expected: '/en-US/', lang: 'en-US', reason: '未翻译页回退 locale 首页' },
    { page: 'en-US/components/locale.html', label: '简体中文', expected: '/components/locale', lang: 'zh-CN', reason: '反向回切中文源页' },
    { page: 'en-US/design/index.html', label: '简体中文', expected: '/design/', lang: 'zh-CN', reason: '反向回切中文源页' },
]

/**
 * 提取锚点内的纯文本：跳过标签与注释，保留其余字符。
 *
 * 用字符扫描替代正则清洗：标签与注释是两种不同结构，正则替换容易留下残余片段
 * （如未匹配到的 `<!--`），也容易被大小写 / 属性内 `>` 绕过。
 *
 * 已知边界：属性值内含 `>` 时（如 `<span title="a>b">`）会把 `b">` 当作文本；
 * 实际输入是 VitePress SSR 产物（属性值中的 `>` 已转义），且 label 为常量，不构成放行风险。
 *
 * @param {string} html 锚点内部标记
 * @returns {string} 去掉标签与注释后的文本（已 trim）
 */
export function extractTextContent(html) {
    let text = ''
    let index = 0
    while (index < html.length) {
        if (html[index] !== '<') {
            text += html[index]
            index += 1
            continue
        }
        if (html.startsWith('<!--', index)) {
            const commentEnd = html.indexOf('-->', index + 4)
            if (commentEnd !== -1) {
                index = commentEnd + 3
                continue
            }
        }
        const tagEnd = html.indexOf('>', index + 1)
        if (tagEnd === -1) {
            text += html.slice(index)
            break
        }
        index = tagEnd + 1
    }
    return text.trim()
}

/**
 * 提取 HTML 中所有「文本等于 label」的锚点及其属性。
 *
 * 同时兼容三种菜单的标记：默认主题的桌面 / 平板菜单把文本包在 span 与注释标记中，
 * 移动端菜单为直接文本。默认主题会把 locale 的 `lang` 绑定为 `lang` / `hreflang`，
 * 并透传 `dir`，因此除 href 外还需核对这三个属性（VitePress 2 契约）。
 */
export function collectAnchorsForLabel(html, label) {
    const anchors = []
    const anchorRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/g
    for (const match of html.matchAll(anchorRe)) {
        if (extractTextContent(match[2]) !== label) {
            continue
        }
        const attrs = {}
        const attrRe = /([^\s=]+)="([^"]*)"/g
        for (const attrMatch of match[1].matchAll(attrRe)) {
            attrs[attrMatch[1]] = attrMatch[2]
        }
        anchors.push({ href: attrs.href, attrs })
    }
    return anchors
}

/** 提取 HTML 中所有「文本等于 label」的锚点 href。 */
export function collectHrefsForLabel(html, label) {
    return collectAnchorsForLabel(html, label).map(({ href }) => href)
}

/** 校验单个页面，返回错误信息列表（空数组表示通过） */
export function checkPage(distDir, testCase) {
    const file = join(distDir, testCase.page)
    if (!existsSync(file)) {
        return [`缺少构建产物：${testCase.page}（请先执行 pnpm docs:build）`]
    }
    const anchors = collectAnchorsForLabel(readFileSync(file, 'utf8'), testCase.label)
    if (anchors.length === 0) {
        return [`${testCase.page}：未找到语言「${testCase.label}」的切换链接`]
    }
    const errors = []
    const requiredAttrs = {
        rel: 'alternate',
        lang: testCase.lang,
        hreflang: testCase.lang,
        dir: 'ltr',
    }
    for (const anchor of anchors) {
        if (anchor.href !== testCase.expected) {
            errors.push(`${testCase.page}：语言「${testCase.label}」链接为 ${anchor.href}，期望 ${testCase.expected}（${testCase.reason}）`)
        }
        for (const [name, expected] of Object.entries(requiredAttrs)) {
            if (!expected) {
                continue
            }
            if (anchor.attrs[name] !== expected) {
                errors.push(`${testCase.page}：语言「${testCase.label}」链接属性 ${name} 应为 ${expected}，实际为 ${anchor.attrs[name] ?? '缺失'}`)
            }
        }
    }
    return errors
}

export function runCheck(distDir = distRoot) {
    const errors = []
    for (const testCase of ROUTING_CASES) {
        errors.push(...checkPage(distDir, testCase))
    }
    return errors
}

function main() {
    const errors = runCheck()
    if (errors.length > 0) {
        for (const error of errors) {
            console.error(`[check-i18n-routing] ✖ ${error}`)
        }
        process.exit(1)
    }
    console.info(`[check-i18n-routing] 通过：${ROUTING_CASES.length} 条语言切换链接符合覆盖感知规则`)
}

if (isDirectExecution(import.meta.url)) {
    main()
}
