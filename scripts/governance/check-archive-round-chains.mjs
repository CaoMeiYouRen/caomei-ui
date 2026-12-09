#!/usr/bin/env node
/**
 * check-archive-round-chains：归档批次记录内 **§1 交付表轮次链 ↔ §3.x 逐轮结论** 的一致性守卫。
 *
 * 为什么需要它：阶段归档记录曾连续三轮把同一事实写成两套口径（§1 表「R2 待审」vs §3.1「R2 Reject」、
 * 继而「R3 待审」vs「R3 Reject」），每次只差一行，人工复核反复漏判。归档记录是历史快照的权威载体，
 * 轮次链与逐轮结论方向相反会让下游低估审计驳回次数。
 *
 * 判定（只对「两侧都有」的轮次判失败，低误报）：
 * 1. §3.x 记录的每个轮次，必须在 §1 某条目的轮次链中出现，且结论方向一致；
 * 2. `待审` 只允许出现在「§3.x 已记录最大轮次 + 1」；
 * 3. §1 轮次链允许包含 §3.x 未记录的轮次（条目级轮次），不判失败。
 *
 * 受检面：`docs/design/governance/*-archive.md` 且含「本批次 Review Gate」小节。
 *
 * 用法：node scripts/governance/check-archive-round-chains.mjs [--root <dir>]
 */
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution } from '../shared/cli.mjs'

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const GOVERNANCE_DIR = 'docs/design/governance'

/** §1 表链中的单步：`R3 Reject` / `R4 待审`。 */
const CHAIN_STEP_RE = /R(\d+)\s*(Pass|Reject|待审)/g
/** §3.x 的轮次条目：`- R2（…）：**Reject**。`。 */
const ROUND_HEADING_RE = /^-\s*R(\d+)[^：:]*[：:]\s*(?:\*\*)?(Pass|Reject|待审)/gm

/**
 * 解析一条归档记录，返回问题列表。
 *
 * @param {string} text 记录正文
 * @param {string} file 文件名（用于报告）
 * @returns {string[]}
 */
export function checkRecord(text, file = 'record.md') {
    if (!text.includes('本批次 Review Gate')) {
        return []
    }
    const issues = []
    const recorded = new Map()
    for (const match of text.matchAll(ROUND_HEADING_RE)) {
        recorded.set(Number(match[1]), match[2])
    }
    if (recorded.size === 0) {
        return issues
    }

    // §1 表：收集所有含轮次链的行
    const tableStart = text.indexOf('## 1.')
    const tableEnd = text.indexOf('## 2.')
    const table = tableStart >= 0 && tableEnd > tableStart ? text.slice(tableStart, tableEnd) : ''
    const chains = []
    for (const line of table.split('\n')) {
        if (!line.trimStart().startsWith('|') || line.includes('---')) {
            continue
        }
        const steps = [...line.matchAll(CHAIN_STEP_RE)].map((match) => ({ round: Number(match[1]), verdict: match[2] }))
        if (steps.length > 0) {
            chains.push({ line: line.trim(), label: line.trim().slice(0, 80), steps })
        }
    }
    if (chains.length === 0) {
        return issues
    }

    const maxRecorded = Math.max(...recorded.keys())
    // 批次行 = 显式标注「归档批次」的行；未标注时回退为唯一含最大已记录轮次的行
    const marked = chains.filter((chain) => chain.line.includes('归档批次'))
    const batchRows = marked.length > 0
        ? marked
        : chains.filter((chain) => chain.steps.some((step) => step.round === maxRecorded))
    if (batchRows.length === 0) {
        return [`${file}：§3.x 记录到第 ${maxRecorded} 轮，但 §1 表无对应轮次链`]
    }
    for (const batchRow of batchRows) {
        for (const [round, verdict] of recorded) {
            const step = batchRow.steps.find((item) => item.round === round)
            if (!step) {
                issues.push(`${file}：§3.x 记录的第 ${round} 轮在批次行轮次链中缺失（${batchRow.label}…）`)
                continue
            }
            if (step.verdict !== verdict) {
                issues.push(`${file}：第 ${round} 轮结论不一致——§1 表「${step.verdict}」/ §3.x「${verdict}」（${batchRow.label}…）`)
            }
        }
        for (const step of batchRow.steps) {
            if (step.verdict === '待审' && step.round !== maxRecorded + 1) {
                issues.push(`${file}：第 ${step.round} 轮标为「待审」，但仅允许在已记录最大轮次（第 ${maxRecorded} 轮）之后（${batchRow.label}…）`)
            }
        }
    }
    return issues
}

/** 扫描目录内全部归档记录。 */
export function checkDir(root = projectRoot) {
    const dir = join(root, GOVERNANCE_DIR)
    const issues = []
    for (const name of readdirSync(dir)) {
        if (!name.endsWith('-archive.md')) {
            continue
        }
        issues.push(...checkRecord(readFileSync(join(dir, name), 'utf8'), name))
    }
    return issues
}

function main() {
    const rootIndex = process.argv.indexOf('--root')
    const root = rootIndex >= 0 ? resolve(process.argv[rootIndex + 1] ?? projectRoot) : projectRoot
    const issues = checkDir(root)
    if (issues.length > 0) {
        console.error('[check-archive-round-chains] 失败：')
        for (const issue of issues) {
            console.error(`  - ${issue}`)
        }
        process.exit(1)
    }
    console.info('[check-archive-round-chains] 通过：归档批次 §1 轮次链与 §3.x 逐轮结论一致')
}

if (isDirectExecution(import.meta.url)) {
    main()
}
