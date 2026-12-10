#!/usr/bin/env node
/**
 * check-matrix-tallies：矩阵型治理记录的「明细 → 汇总」对账守卫。
 *
 * 为什么需要它：矩阵型记录把同一批命中行写在两处——逐条明细表（`| 理由码 | 归类 | 目标 | 命中 |`）
 * 与计数对账表（`### 4.1` 的 `| 库 | 类别 | 命中行 | 各归类 |`）。两处靠手工同步时，
 * 改判一行就会让汇总数字与明细脱节，而 `lint-md` / 表格列数 / 治理记录守卫都不校验数量关系。
 * 该类缺陷在同一记录的三轮审计里复发（改判后 §4.1 未同步、汇总行与列表项数不符）。
 *
 * 判定：
 * 1. 每个明细小节标题 `#### <名称>（N 行 / M 组）` 的 N 必须等于该节各行命中行号计数之和；
 * 2. 归类由理由码前缀决定（B 品牌化 / D 缺陷修补 / G 能力缺口 / N 不参与判定 / C 非规则行）；
 * 3. `### 4.1` 表每行的「命中行」与各归类格必须与明细聚合相等，同一 (库, 类别) 不得重名；
 *    合计行（首格为 `**合计**` 或 `合计`）必须等于各库求和；
 * 4. `### 4.2` 表的数值列之和必须等于命中行总数。
 *
 * 用法：node scripts/governance/check-matrix-tallies.mjs [--root <dir>]
 */
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution } from '../shared/cli.mjs'

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const SCAN_DIR = 'docs/design/governance'
export const BUCKETS = ['品牌化', '缺陷修补', '能力缺口', '不参与判定', '非规则行']
export const CODE_BUCKET = { B: '品牌化', D: '缺陷修补', G: '能力缺口', N: '不参与判定', C: '非规则行' }

/** 按未转义 `|` 切分表格行并去掉首尾空单元。 */
export function splitRow(line) {
    const cells = line.trim().split(/(?<!\\)\|/)
    if (cells[0] === '') {
        cells.shift()
    }
    if (cells[cells.length - 1] === '') {
        cells.pop()
    }
    return cells.map((cell) => cell.trim())
}

/** 归一化小节名 / 汇总行标签，使「库 · 类别」与「库 / 类别」可比。 */
export function normalizeLabel(label) {
    return label.replaceAll('`', '').replace(/\s*[·/]\s*/, ' / ').trim()
}

/** 统计单元格内的 `文件:行号[,行号…]` 参照数。 */
export function countHits(cell) {
    let total = 0
    for (const match of cell.matchAll(/[\w./[\]-]+\.(?:vue|scss|css|ts|mjs):((?:\d+,?)+)/g)) {
        total += match[1].split(',').filter(Boolean).length
    }
    return total
}

/**
 * 解析明细小节：`#### <名称>（N 行 / M 组）` 后紧跟的明细表。
 *
 * @param {string} text 记录正文
 * @returns {{ name: string, declared: number, counted: number, tallies: Record<string, number> }[]}
 */
export function parseSections(text) {
    const lines = text.split('\n')
    const sections = []
    let current = null
    for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index]
        const heading = line.match(/^####\s+(.+?)（(\d+)\s*行\s*\/\s*(\d+)\s*组）\s*$/)
        if (heading) {
            current = { name: heading[1], declared: Number(heading[2]), counted: 0, tallies: {} }
            sections.push(current)
            continue
        }
        if (/^#{2,4}\s/.test(line)) {
            // 明细小节的表在下一个任意级别标题处结束
            if (current) {
                current = null
            }
            continue
        }
        if (!current || !line.trim().startsWith('|')) {
            continue
        }
        const cells = splitRow(line)
        if (cells.length !== 4 || !/^[A-Z]\d$/.test(cells[0])) {
            continue
        }
        const bucket = CODE_BUCKET[cells[0][0]]
        if (!bucket) {
            continue
        }
        const hits = countHits(cells[3])
        current.counted += hits
        current.tallies[bucket] = (current.tallies[bucket] || 0) + hits
    }
    return sections
}

/** 取 `### 4.1` / `### 4.2` 下的表格行。 */
export function parseSummaryTable(text, heading) {
    const lines = text.split('\n')
    const start = lines.findIndex((line) => line.trim() === heading)
    if (start < 0) {
        return []
    }
    const rows = []
    for (let index = start + 1; index < lines.length; index += 1) {
        const line = lines[index]
        if (/^#{1,3}\s/.test(line)) {
            break
        }
        if (!line.trim().startsWith('|')) {
            if (rows.length > 0) {
                break
            }
            continue
        }
        const cells = splitRow(line)
        if (cells.every((cell) => /^:?-+:?$/.test(cell) || cell === '')) {
            continue
        }
        rows.push(cells)
    }
    return rows
}

/**
 * 审计一份矩阵型记录。
 *
 * @param {string} text 记录正文
 * @param {string} file 文件名（用于报告）
 * @returns {string[]} 问题列表
 */
export function auditRecord(text, file = 'record.md') {
    const issues = []
    const sections = parseSections(text)
    if (sections.length === 0) {
        return issues
    }
    for (const section of sections) {
        if (section.counted !== section.declared) {
            issues.push(`${file}：「${section.name}」标题声明 ${section.declared} 行，明细实计 ${section.counted} 行`)
        }
    }
    const aggregated = new Map()
    for (const section of sections) {
        const key = normalizeLabel(section.name)
        const entry = aggregated.get(key) || { total: 0, buckets: Object.fromEntries(BUCKETS.map((bucket) => [bucket, 0])) }
        entry.total += section.counted
        for (const bucket of BUCKETS) {
            entry.buckets[bucket] += section.tallies[bucket] || 0
        }
        aggregated.set(key, entry)
    }

    const rows = parseSummaryTable(text, '### 4.1 按库 / 类别')
    if (rows.length === 0) {
        issues.push(`${file}：有明细小节但缺少「### 4.1 按库 / 类别」汇总表（或标题被改名）`)
        return issues
    }
    const seen = new Map()
    let grand = 0
    const grandBuckets = Object.fromEntries(BUCKETS.map((bucket) => [bucket, 0]))
    for (const cells of rows) {
        if (cells.length < 8) {
            continue
        }
        const isTotal = cells[0].replaceAll('*', '') === '合计' || cells[0].startsWith('**合计')
        const numbers = cells.slice(2, 8).map((cell) => Number(cell.replaceAll('**', '').replaceAll('`', '').trim()))
        if (numbers.some((number) => Number.isNaN(number))) {
            continue
        }
        const [declaredTotal, ...declaredBuckets] = numbers
        const bucketSum = declaredBuckets.reduce((sum, value) => sum + value, 0)
        if (isTotal) {
            if (declaredTotal !== grand || bucketSum !== declaredTotal) {
                issues.push(`${file}：4.1 合计行声明 ${declaredTotal} 行，各库求和 ${grand} 行；各归类求和 ${bucketSum} 行`)
            }
            for (const [index, bucket] of BUCKETS.entries()) {
                if (declaredBuckets[index] !== grandBuckets[bucket]) {
                    issues.push(`${file}：4.1 合计行「${bucket}」声明 ${declaredBuckets[index]}，各库求和 ${grandBuckets[bucket]}`)
                }
            }
            continue
        }
        if (bucketSum !== declaredTotal) {
            issues.push(`${file}：4.1 行「${cells[0]} / ${cells[1]}」命中 ${declaredTotal} 行，各归类求和 ${bucketSum} 行`)
        }
        const key = normalizeLabel(`${cells[0]} / ${cells[1]}`)
        const detail = aggregated.get(key)
        if (!detail) {
            issues.push(`${file}：4.1 行「${key}」在明细小节里没有对应「#### ${key}」`)
            continue
        }
        if (seen.has(key)) {
            issues.push(`${file}：4.1 出现重复行「${key}」`)
        }
        seen.set(key, true)
        if (detail.total !== declaredTotal) {
            issues.push(`${file}：4.1 行「${key}」声明 ${declaredTotal} 行，明细实计 ${detail.total} 行`)
        }
        for (const [index, bucket] of BUCKETS.entries()) {
            if (detail.buckets[bucket] !== declaredBuckets[index]) {
                issues.push(`${file}：4.1 行「${key}」的「${bucket}」声明 ${declaredBuckets[index]}，明细实计 ${detail.buckets[bucket]}`)
            }
        }
        grand += declaredTotal
        for (const [index, bucket] of BUCKETS.entries()) {
            grandBuckets[bucket] += declaredBuckets[index]
        }
    }
    for (const key of aggregated.keys()) {
        if (!seen.has(key)) {
            issues.push(`${file}：明细小节「${key}」在 4.1 里没有对应行`)
        }
    }

    const judgementRows = parseSummaryTable(text, '### 4.2 判定分布')
    const judgementTotal = judgementRows
        .filter((cells) => cells.length === 3 && /^\d+$/.test(cells[1]))
        .reduce((sum, cells) => sum + Number(cells[1]), 0)
    if (judgementRows.length > 0 && judgementTotal !== grand) {
        issues.push(`${file}：4.2 判定分布求和 ${judgementTotal}，与 4.1 命中总数 ${grand} 不等`)
    }
    return issues
}

/** 受检面：声明了理由码明细表的治理记录。 */
export function collectRecords(root) {
    const dir = join(root, SCAN_DIR)
    return readdirSync(dir)
        .filter((name) => name.endsWith('.md'))
        .map((name) => join(dir, name))
        .filter((file) => readFileSync(file, 'utf8').includes('| 理由码 |'))
}

export function main(argv = process.argv.slice(2)) {
    const rootIndex = argv.indexOf('--root')
    const root = rootIndex >= 0 ? resolve(argv[rootIndex + 1]) : projectRoot
    const files = collectRecords(root)
    const issues = []
    for (const file of files) {
        const relative = file.slice(root.length + 1)
        issues.push(...auditRecord(readFileSync(file, 'utf8'), relative))
    }
    if (!files.length) {
        issues.push(`受检面为空：${SCAN_DIR} 下没有声明「| 理由码 |」的记录`)
    }
    if (issues.length) {
        console.error(`[check-matrix-tallies] ${issues.length} 处问题（受检 ${files.length} 份记录）`)
        for (const issue of issues) {
            console.error(`  - ${issue}`)
        }
        return 1
    }
    console.info(`[check-matrix-tallies] OK：${files.length} 份矩阵记录的明细与 4.1 / 4.2 汇总一致`)
    return 0
}

if (isDirectExecution(import.meta.url)) {
    process.exitCode = main()
}
