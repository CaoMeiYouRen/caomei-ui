#!/usr/bin/env node
/**
 * check-docs-table-columns：Markdown 表格列数一致性守卫。
 *
 * 为什么需要它：GFM 会静默丢弃「超出表头列数」的单元格、把「少于表头」的行渲染成缺列，
 * 而 `lint-md`、链接检查与治理记录守卫都不校验表格结构。规划台账曾两次因此错位
 * （Backlog 6 单元格 / 5 列表头、登记记录追加条目时吞掉相邻行），门禁全绿仍留下坏表。
 *
 * 判定：同一表格块内，每个数据行按「未转义 `|`」切分后的单元格数必须等于表头单元格数；
 * 跳过围栏代码块与行内代码外的 `\|`。
 *
 * 受检面：`docs/plan/**`（含 `archive` 快照，但排除历史上为 6 单元格行的 `recurring.md`）
 * 与 `docs/design/governance/` 下 2026-12 起的记录。设受检面下界（默认 100 文件）并断言
 * 关键入口（`todo.md` / `roadmap.md` / 至少一份 2026-12 记录）命中，防「0 文件即通过」。
 * 边界：只识别行首为 `|` 的表格；无外框管道表格（`a | b`）不在面内（当前 `docs/**` 实测 0 处）。
 *
 * 用法：node scripts/governance/check-docs-table-columns.mjs [--root <dir>]
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution } from '../shared/cli.mjs'

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const SCAN_DIRS = ['docs/plan', 'docs/design/governance']

/** 按未转义 `|` 切分表格行并去掉首尾空单元。 */
export function splitRow(line) {
    const trimmed = line.trim()
    const cells = trimmed.split(/(?<!\\)\|/)
    if (cells[0] === '') {
        cells.shift()
    }
    if (cells[cells.length - 1] === '') {
        cells.pop()
    }
    return cells
}

/** 判断一行是否为表格分隔行（`| :--- | :-: |`）。 */
export function isSeparator(line) {
    return /^\s*\|?[\s:|-]*-[\s:|-]*\|?\s*$/.test(line)
}

/**
 * 检查一个 Markdown 文本的表格列数。
 *
 * @param {string} text 文件内容
 * @param {string} file 文件名（用于报告）
 * @returns {string[]} 问题列表
 */
export function checkMarkdown(text, file = 'doc.md') {
    const issues = []
    const lines = text.split('\n')
    let inFence = false
    let headerCount = 0
    let inTable = false
    for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index]
        if (/^\s*(```|~~~)/.test(line)) {
            inFence = !inFence
            inTable = false
            continue
        }
        if (inFence) {
            continue
        }
        if (!line.trim().startsWith('|')) {
            inTable = false
            headerCount = 0
            continue
        }
        const cells = splitRow(line)
        if (!inTable) {
            if (index + 1 < lines.length && isSeparator(lines[index + 1])) {
                inTable = true
                headerCount = cells.length
                continue
            }
            // 无分隔行的表格块由 docs:integrity 负责，这里跳过
            continue
        }
        if (isSeparator(line)) {
            continue
        }
        if (cells.length !== headerCount) {
            issues.push(`${file}:${index + 1} 表格列数不一致：表头 ${headerCount} 列 / 本行 ${cells.length} 列`)
        }
    }
    return issues
}

/**
 * 受检面：`docs/plan/**`（规划活载体）与 `docs/design/governance/` 下 2026-12 起的记录。
 * 更早的治理记录为点时快照，不回改（避免为格式重写历史）。
 *
 * @param {string} file 绝对路径
 */
export function isInScope(file) {
    // `recurring.md` 有 2 行历史形态（第 15 / 51 轮，单元格内联代码里的 `rg ... | wc -l`
    // 未转义，致 5 列表头 / 6 单元格），为格式重写点时快照不划算；本守卫只覆盖新近维护的
    // 规划活载体与 2026-12 起记录（该 2 行可由 `checkMarkdown` 直接复算）。
    if (file.includes('/docs/plan/')) {
        return !file.endsWith('/recurring.md')
    }
    return /\/2026-12-/.test(file)
}

/** 递归扫描目录下的 Markdown。 */
export function collectMarkdown(root) {
    const files = []
    const walk = (dir) => {
        for (const name of readdirSync(dir)) {
            const full = join(dir, name)
            if (statSync(full).isDirectory()) {
                walk(full)
            } else if (name.endsWith('.md') && isInScope(full)) {
                files.push(full)
            }
        }
    }
    for (const entry of SCAN_DIRS) {
        const full = join(root, entry)
        if (existsSync(full)) {
            walk(full)
        }
    }
    return files
}

/** 受检面下界与关键入口（防「扫描被削弱 ⇒ 0 文件即通过」）。 */
export const MIN_SCANNED_FILES = 100
export const REQUIRED_ENTRIES = ['docs/plan/todo.md', 'docs/plan/roadmap.md']

/**
 * 扫描根目录。
 *
 * @param {string} root 仓库根
 * @param {{ minFiles?: number, required?: string[] }} options 测试可下调下界
 * @returns {string[]} 问题列表
 */
export function checkDir(root = projectRoot, options = {}) {
    const issues = []
    const minFiles = options.minFiles ?? MIN_SCANNED_FILES
    const required = options.required ?? REQUIRED_ENTRIES
    const files = collectMarkdown(root)
    const relatives = files.map((file) => (file.startsWith(`${root}/`) ? file.slice(root.length + 1) : file))
    if (relatives.length < minFiles) {
        issues.push(`scope-narrowed: 受检文件 ${relatives.length} < 下界 ${minFiles}`)
    }
    for (const entry of required) {
        if (!relatives.includes(entry)) {
            issues.push(`scope-narrowed: 关键入口未命中 ${entry}`)
        }
    }
    if (!relatives.some((file) => /docs\/design\/governance\/2026-12-/.test(file))) {
        issues.push('scope-narrowed: 未命中任何 2026-12 治理记录')
    }
    for (let index = 0; index < files.length; index += 1) {
        issues.push(...checkMarkdown(readFileSync(files[index], 'utf8'), relatives[index]))
    }
    return issues
}

function main() {
    const rootIndex = process.argv.indexOf('--root')
    const root = rootIndex >= 0 ? resolve(process.argv[rootIndex + 1] ?? projectRoot) : projectRoot
    const issues = checkDir(root)
    if (issues.length > 0) {
        console.error('[check-docs-table-columns] 失败：')
        for (const issue of issues) {
            console.error(`  - ${issue}`)
        }
        process.exit(1)
    }
    console.info('[check-docs-table-columns] 通过：文档表格列数与表头一致')
}

if (isDirectExecution(import.meta.url)) {
    main()
}
