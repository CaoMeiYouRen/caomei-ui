#!/usr/bin/env node

/**
 * check-front-door：文档「前门」结构与体量守卫。
 *
 * 受检面：README（中 / 英）、文档首页（中 / 英）、getting-started（中 / 英）与顶部导航。
 * 判定：
 * 1. README ≤140 行；首个代码块是 `pnpm add caomei-ui`；含 `<CaomeiButton` 示例；非代码行 ≤300 字符；
 * 2. 首页 ≤80 行；含安装命令与组件预览；不出现架构 / 组件设计 / 规范 / 规划 / 开发 / 发布等内部入口；
 * 3. getting-started ≤100 行；首个代码块在前 25 行内；不出现「可选 peer 依赖 / 裸 Node ESM / 本地联调 / 路线图」；
 *    并消费 `theme.version`；
 * 4. 顶部导航 5 项 + 版本：指南 / 组件 / 开发 / 项目 / GitHub；设计 / 规范 / 规划不再是顶层项。
 *
 * 用法：
 *   node scripts/docs/check-front-door.mjs
 *   node scripts/docs/check-front-door.mjs --root <dir>
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution } from '../shared/cli.mjs'

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

export const FRONT_DOOR_LIMITS = {
    readme: 140,
    home: 80,
    gettingStarted: 100,
}

export const INTERNAL_HOME_PATHS = [
    '/design/architecture',
    '/design/components',
    '/standards/',
    '/plan/',
    '/guide/development',
    '/guide/release',
]

const NAV_EXPECTED = {
    zh: ['指南', '组件', '开发', '项目', 'GitHub'],
    en: ['Guide', 'Components', 'Development', 'Project', 'GitHub'],
}
const NAV_FORBIDDEN = new Set(['设计', '规范', '规划', 'Design', 'Standards', 'Plan'])

/** `wc -l` 语义：文本按换行计数（末尾换行不计入额外一行）。 */
export function countLines(content) {
    return content.endsWith('\n') ? content.split('\n').length - 1 : content.split('\n').length
}

/** 第一个围栏代码块的起始行号（1 基）；找不到返回 `null`。 */
export function firstCodeBlockLine(content) {
    const lines = content.split('\n')
    const index = lines.findIndex((line) => line.trimStart().startsWith('```'))
    return index < 0 ? null : index + 1
}

/** 第一个围栏代码块内容；找不到返回 `''`。 */
export function firstCodeBlock(content) {
    const lines = content.split('\n')
    const start = lines.findIndex((line) => line.trimStart().startsWith('```'))
    if (start < 0) {
        return ''
    }
    const end = lines.findIndex((line, index) => index > start && line.trimStart().startsWith('```'))
    return lines.slice(start + 1, end < 0 ? undefined : end).join('\n')
}

/** 非代码行最大字符数（跳过围栏代码块）。 */
export function maxProseLineLength(content) {
    let max = 0
    let inCode = false
    for (const line of content.split('\n')) {
        if (line.trimStart().startsWith('```')) {
            inCode = !inCode
            continue
        }
        if (!inCode) {
            max = Math.max(max, line.length)
        }
    }
    return max
}

/** 提取 `config.ts` 中每个 `nav: [...]` 的顶层文本项。 */
export function extractNavGroups(configText) {
    const groups = []
    const pattern = /nav:\s*\[/g
    let match
    while ((match = pattern.exec(configText))) {
        const start = match.index + match[0].length - 1
        let depth = 0
        let end = -1
        for (let index = start; index < configText.length; index += 1) {
            if (configText[index] === '[') {
                depth += 1
            } else if (configText[index] === ']') {
                depth -= 1
                if (depth === 0) {
                    end = index
                    break
                }
            }
        }
        if (end < 0) {
            continue
        }
        const body = configText.slice(start + 1, end)
        const items = []
        let brace = 0
        let current = ''
        for (const char of body) {
            if (char === '{') {
                brace += 1
                if (brace === 1) {
                    current = ''
                    continue
                }
            }
            if (char === '}') {
                brace -= 1
                if (brace === 0) {
                    items.push(current)
                    current = ''
                    continue
                }
            }
            if (brace > 0) {
                current += char
            }
        }
        groups.push(items.map((item) => /text:\s*'([^']+)'/.exec(item)?.[1] ?? /text:\s*`([^`]+)`/.exec(item)?.[1]).filter(Boolean))
    }
    return groups
}

function read(root, file) {
    const absolute = join(root, file)
    return existsSync(absolute) ? readFileSync(absolute, 'utf8') : null
}

/** 检查前门；返回问题列表（`[]` 表示通过）。 */
export function checkFrontDoor(root = projectRoot) {
    const issues = []
    const readmeZh = read(root, 'README.md')
    const readmeEn = read(root, 'README.en-US.md')
    const homeZh = read(root, 'docs/index.md')
    const homeEn = read(root, 'docs/i18n/en-US/index.md')
    const gsZh = read(root, 'docs/guide/getting-started.md')
    const gsEn = read(root, 'docs/i18n/en-US/guide/getting-started.md')
    const config = read(root, 'docs/.vitepress/config.ts')

    for (const [file, content] of [['README.md', readmeZh], ['README.en-US.md', readmeEn]]) {
        if (!content) {
            issues.push(`${file}: 缺少文件`)
            continue
        }
        if (countLines(content) > FRONT_DOOR_LIMITS.readme) {
            issues.push(`${file}: ${countLines(content)} 行，超过 ${FRONT_DOOR_LIMITS.readme} 行`)
        }
        if (!firstCodeBlock(content).includes('pnpm add caomei-ui')) {
            issues.push(`${file}: 首个代码块不是安装命令`)
        }
        if (!content.includes('<CaomeiButton')) {
            issues.push(`${file}: 缺少 Button 示例`)
        }
        if (maxProseLineLength(content) > 300) {
            issues.push(`${file}: 存在超过 300 字符的非代码行`)
        }
    }

    for (const [file, content] of [['docs/index.md', homeZh], ['docs/i18n/en-US/index.md', homeEn]]) {
        if (!content) {
            issues.push(`${file}: 缺少文件`)
            continue
        }
        if (countLines(content) > FRONT_DOOR_LIMITS.home) {
            issues.push(`${file}: ${countLines(content)} 行，超过 ${FRONT_DOOR_LIMITS.home} 行`)
        }
        if (!content.includes('pnpm add caomei-ui')) {
            issues.push(`${file}: 缺少安装命令`)
        }
        if (!content.includes('home-preview') && !content.includes('<CaomeiButton')) {
            issues.push(`${file}: 缺少组件预览`)
        }
        for (const banned of INTERNAL_HOME_PATHS) {
            if (content.includes(banned)) {
                issues.push(`${file}: 仍出现内部入口 ${banned}`)
            }
        }
    }

    for (const [file, content] of [
        ['docs/guide/getting-started.md', gsZh],
        ['docs/i18n/en-US/guide/getting-started.md', gsEn],
    ]) {
        if (!content) {
            issues.push(`${file}: 缺少文件`)
            continue
        }
        if (countLines(content) > FRONT_DOOR_LIMITS.gettingStarted) {
            issues.push(`${file}: ${countLines(content)} 行，超过 ${FRONT_DOOR_LIMITS.gettingStarted} 行`)
        }
        const firstCode = firstCodeBlockLine(content)
        if (firstCode === null || firstCode > 25) {
            issues.push(`${file}: 首个代码块在第 ${firstCode ?? '?'} 行，应在前 25 行内`)
        }
        for (const banned of ['可选 peer 依赖', '裸 Node ESM', '本地联调', '路线图']) {
            if (content.includes(banned)) {
                issues.push(`${file}: 仍出现 ${banned}`)
            }
        }
        if (!content.includes('theme.version')) {
            issues.push(`${file}: 未消费 theme.version`)
        }
    }

    if (!config) {
        issues.push('docs/.vitepress/config.ts: 缺少文件')
    } else {
        const groups = extractNavGroups(config)
        for (const lang of ['zh', 'en']) {
            const marker = lang === 'zh' ? '指南' : 'Guide'
            const texts = groups.find((group) => group.includes(marker)) ?? []
            const expected = NAV_EXPECTED[lang]
            const missing = expected.filter((text) => !texts.includes(text))
            if (missing.length > 0) {
                issues.push(`顶部导航（${lang}）缺少：${missing.join(' / ')}`)
            }
            const forbidden = texts.filter((text) => NAV_FORBIDDEN.has(text))
            if (forbidden.length > 0) {
                issues.push(`顶部导航（${lang}）仍有顶层内部项：${forbidden.join(' / ')}`)
            }
        }
    }

    return issues
}

export function main(argv = process.argv.slice(2)) {
    const rootIndex = argv.indexOf('--root')
    const root = rootIndex >= 0 && argv[rootIndex + 1] ? resolve(argv[rootIndex + 1]) : projectRoot
    const issues = checkFrontDoor(root)
    if (issues.length === 0) {
        console.info('[check-front-door] OK：README / 首页 / getting-started / 顶部导航符合前门合同')
        return 0
    }
    for (const issue of issues) {
        console.error(`[check-front-door] ${issue}`)
    }
    console.error(`[check-front-door] ${issues.length} 处问题`)
    return 1
}

if (isDirectExecution(import.meta.url)) {
    process.exitCode = main()
}
