#!/usr/bin/env node

/**
 * check-mobile-matrix-counts：移动端就绪矩阵的「生成口径」计数守卫。
 *
 * 背景：矩阵表新增 / 删除行后，页首「生成口径」中的总行数、§3 模式行数、无专属规则行数、
 * 对账句与「已知缺口」段落的计数需要同步；该口径无法被既有 `docs:check:*` 覆盖，曾出现中英漂移。
 *
 * 判定：只在「矩阵 / Matrix」段内解析表头定位「依据 / Source」列，按该列统计 `§3 #n` 与
 * 「无专属规则 / No dedicated rule」，与页内声明的数字逐项比对，并断言模式行 + 无规则行 = 总行数；
 * 任一不一致即失败。
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution } from '../shared/cli.mjs'

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

const PAGES = [
    {
        file: 'docs/guide/mobile-readiness.md',
        section: /^## 矩阵$/m,
        header: /\|\s*组件\s*\|/,
        basisColumn: '依据',
        total: /当前 \*\*(\d+) 行\*\*/,
        pattern: /\*\*(\d+) 行\*\*有 §3 登记的模式/,
        noRule: /\*\*(\d+) 行\*\*无专属规则/,
        known: /- (\d+) 行(?:「随容器收敛」的组件|无专属窄屏规则)/,
        reconciliation: /已登记 (\d+) 行/,
        noRuleToken: /无专属规则/,
    },
    {
        file: 'docs/i18n/en-US/guide/mobile-readiness.md',
        section: /^## Matrix$/m,
        header: /\|\s*Component\s*\|/,
        basisColumn: 'Source',
        total: /currently \*\*(\d+) rows\*\*/,
        pattern: /\*\*(\d+) rows\*\* carry a §3 pattern/,
        noRule: /\*\*(\d+) rows\*\* have no dedicated rule/,
        known: /- The (\d+) (?:rows without a dedicated rule|"follows the container" rows)/,
        reconciliation: /registers (\d+) rows/,
        noRuleToken: /No dedicated rule/,
    },
]

/** 取页内声明的计数（缺失返回 null）。 */
function declared(content, regex) {
    const match = content.match(regex)
    return match ? Number(match[1]) : null
}

/** 截取矩阵段（从段标题到下一个二级标题）。 */
function matrixSection(content, config) {
    const start = content.search(config.section)
    if (start === -1) {
        return null
    }
    const rest = content.slice(start + 1)
    const next = rest.search(/^## /m)
    return next === -1 ? content.slice(start) : content.slice(start, start + 1 + next)
}

/** 解析矩阵表数据行，按「依据」列统计模式行与无专属规则行。 */
export function countMatrixRows(content, config) {
    const section = matrixSection(content, config)
    if (section === null) {
        return null
    }
    const lines = section.split('\n')
    const headerIndex = lines.findIndex((line) => config.header.test(line))
    if (headerIndex === -1) {
        return null
    }
    const basisIndex = lines[headerIndex].split('|').findIndex((cell) => cell.trim() === config.basisColumn)
    if (basisIndex === -1) {
        return null
    }
    const rows = lines.filter((line) => /^\|\s*`[a-z0-9-]+`\s*\|/.test(line))
    let pattern = 0
    let noRule = 0
    for (const row of rows) {
        const basis = (row.split('|')[basisIndex] ?? '').trim()
        if (config.noRuleToken.test(basis)) {
            noRule += 1
            continue
        }
        if (/§3 #\d+/.test(basis)) {
            pattern += 1
        }
    }
    return { total: rows.length, pattern, noRule }
}

/**
 * 校验一页：返回问题描述数组（空数组 = 通过）。
 * @param {string} content 页面内容
 * @param {(typeof PAGES)[number]} config 页面配置
 */
export function checkPage(content, config) {
    const actual = countMatrixRows(content, config)
    if (actual === null) {
        return [`${config.file}：未找到矩阵段 / 表头 / 「${config.basisColumn}」列`]
    }
    const issues = []
    const expectations = [
        ['总行数', config.total, actual.total],
        ['§3 模式行数', config.pattern, actual.pattern],
        ['无专属规则行数', config.noRule, actual.noRule],
        ['已知缺口段行数', config.known, actual.noRule],
        ['对账句行数', config.reconciliation, actual.total],
    ]
    for (const [label, regex, value] of expectations) {
        const expected = declared(content, regex)
        if (expected === null) {
            issues.push(`${config.file}：未找到「${label}」声明`)
            continue
        }
        if (expected !== value) {
            issues.push(`${config.file}：${label} 声明 ${expected}，表内实际 ${value}`)
        }
    }
    if (actual.pattern + actual.noRule !== actual.total) {
        issues.push(`${config.file}：模式行 ${actual.pattern} + 无规则行 ${actual.noRule} ≠ 总行数 ${actual.total}（存在未分类行）`)
    }
    return issues
}

/** 校验中英两页。 */
export function checkMatrixCounts(root = projectRoot) {
    const issues = []
    for (const config of PAGES) {
        issues.push(...checkPage(readFileSync(join(root, config.file), 'utf8'), config))
    }
    return issues
}

function main() {
    const issues = checkMatrixCounts()
    if (issues.length > 0) {
        console.error('[check-mobile-matrix-counts] 失败：')
        for (const issue of issues) {
            console.error(`  - ${issue}`)
        }
        process.exit(1)
    }
    console.info('[check-mobile-matrix-counts] 通过：中英矩阵计数与表内行数一致')
}

if (isDirectExecution(import.meta.url)) {
    main()
}
