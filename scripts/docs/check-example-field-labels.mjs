#!/usr/bin/env node

/**
 * check-example-field-labels：文档示例「placeholder 冒充可访问名」AST 守卫。
 *
 * 背景：文档示例里常有 `<CaomeiInput placeholder="请输入数量" />`。`placeholder` 只是提示，
 * 不是可访问名；读屏器在输入后也读不到它。Password `states` 示例已经修复，但同类写法仍有存量。本守卫用 `vue/compiler-sfc` 解析示例模板，找出**有 `placeholder`
 * 且没有 `label` / `aria-label` / `aria-labelledby`、也不在 `CaomeiFormItem` /
 * 原生 `<label>` 内**的表单控件；`CaomeiFloatLabel` 的标签以内部 `<label for>` + 控件 `id`
 * 的静态配对识别，不按祖先整体豁免。
 *
 * 存量处理：现有示例按 `file | tag | placeholder` 计数冻结在
 * `example-field-labels-baseline.json`。新增命中即失败；基线条目在示例中消失即
 * `baseline-stale` 失败（防止清单腐烂）。修复示例后运行 `--update` 收缩基线。
 *
 * 判定边界：
 * - 只解析 `<template>`，脚本块与样式块不参与；
 * - `:id` 等动态 id 与跨文件 `<label for>` 不做解析（判定面取静态可见证据）；
 * - 原生 `<label>` 包裹、带 `label` 的 `CaomeiFormItem` 祖先、静态 `label for` ↔ `id` 配对视为已有可见标签；
 * - 受检面为 `docs/**\/examples/**\/*.vue`（中英示例同口径）。
 *
 * 用法：
 *   node scripts/docs/check-example-field-labels.mjs            # 有新增 / 失效基线即 exit 1
 *   node scripts/docs/check-example-field-labels.mjs --update   # 按当前仓库重写基线
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'vue/compiler-sfc'
import { isDirectExecution } from '../shared/cli.mjs'

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const BASELINE_FILE = join(dirname(fileURLToPath(import.meta.url)), 'example-field-labels-baseline.json')

/** 渲染文本输入并接受 `placeholder` 的控件（原生与库内字段组件）。 */
export const CONTROL_TAGS = new Set([
    'input',
    'textarea',
    'select',
    'CaomeiInput',
    'CaomeiTextarea',
    'CaomeiSelect',
    'CaomeiCombobox',
    'CaomeiAutoComplete',
    'CaomeiInputNumber',
    'CaomeiPassword',
    'CaomeiDatePicker',
    'CaomeiTimePicker',
    'CaomeiTagsInput',
    'CaomeiMultiSelect',
    'CaomeiTreeSelect',
    'CaomeiPicker',
    'CaomeiColorPicker',
    'CaomeiInputOtp',
    'CaomeiSearchBar',
    'CaomeiCascader',
    'CaomeiTransfer',
])

/** 提供可见标签的祖先容器（FloatLabel 通过内部 `label for` 配对识别，不在本表）。 */
export const LABEL_PROVIDERS = new Set(['CaomeiFormItem'])

/** 可访问名 / 标签类属性。 */
const LABEL_PROPS = new Set(['label', 'aria-label', 'aria-labelledby'])

/** 收集中英示例目录下的 `.vue` 示例。 */
export function collectExampleFiles(repoRoot = projectRoot) {
    const files = []
    const walk = (dir) => {
        for (const entry of readdirSync(dir)) {
            const path = join(dir, entry)
            if (statSync(path).isDirectory()) {
                walk(path)
            } else if (path.endsWith('.vue')) {
                files.push(path)
            }
        }
    }
    for (const dir of ['examples', join('i18n', 'en-US', 'examples')]) {
        const root = join(repoRoot, 'docs', dir)
        if (!existsSync(root)) {
            throw new Error(`示例目录不存在：${root}`)
        }
        walk(root)
    }
    return files
}

/** 读取元素上的属性名（静态属性或 `v-bind` 参数）。 */
function propName(node) {
    if (node.type === 6) {
        return node.name
    }
    if (node.type === 7 && node.name === 'bind' && node.arg) {
        return node.arg.content
    }
    return null
}

/** 元素是否声明了任一属性。 */
function hasAnyProp(node, names) {
    return (node.props ?? []).some((prop) => names.has(propName(prop)))
}

/** 取静态属性值（`id` / `for` 配对用）；动态绑定返回 `undefined`。 */
function staticPropValue(node, name) {
    const prop = (node.props ?? []).find((item) => item.type === 6 && item.name === name)
    return prop?.value?.content
}

/** 取 placeholder 的可比较文本：静态值或绑定表达式。 */
function placeholderKey(node) {
    const prop = (node.props ?? []).find((item) => propName(item) === 'placeholder')
    if (!prop) {
        return undefined
    }
    if (prop.type === 6) {
        return prop.value?.content ?? ''
    }
    if (prop.type === 7) {
        return prop.exp?.content ?? ''
    }
    return ''
}

/**
 * 检测一段示例源码中的「仅 placeholder」表单控件。
 *
 * @param {string} source SFC 源码
 * @param {string} [filename] 文件名（错误定位用）
 * @returns {{ tag: string, line: number, placeholder: string, message: string }[]}
 */
export function detectPlaceholderOnlyControls(source, filename = 'example.vue') {
    const { descriptor, errors } = parse(source, { filename })
    const parseErrors = [...errors, ...(descriptor.template?.errors ?? [])]
    if (parseErrors.length > 0) {
        const first = parseErrors[0]
        throw new Error(`模板解析失败：${String((first && typeof first === 'object' && 'message' in first) ? first.message : first)}`)
    }
    const ast = descriptor.template?.ast
    if (!ast) {
        return []
    }

    /** 文件内静态 `<label for>` 的目标 id 集合 */
    const labelForIds = new Set()
    const collectLabelFors = (node) => {
        if (node.type === 1) {
            if (node.tag === 'label') {
                const target = staticPropValue(node, 'for')
                if (target) {
                    labelForIds.add(target)
                }
            }
            for (const child of node.children ?? []) {
                collectLabelFors(child)
            }
        } else {
            for (const child of node.children ?? []) {
                collectLabelFors(child)
            }
        }
    }
    collectLabelFors(ast)

    const findings = []
    const walk = (node, ancestors) => {
        if (!node) {
            return
        }
        if (node.type === 1) {
            const placeholder = placeholderKey(node)
            if (CONTROL_TAGS.has(node.tag) && placeholder !== undefined) {
                const hasLabelProp = hasAnyProp(node, LABEL_PROPS)
                const id = staticPropValue(node, 'id')
                const hasLabelFor = Boolean(id && labelForIds.has(id))
                const hasLabelAncestor = ancestors.some((ancestor) =>
                    ancestor.tag === 'label'
                    || (LABEL_PROVIDERS.has(ancestor.tag) && hasAnyProp(ancestor, LABEL_PROPS)),
                )
                if (!hasLabelProp && !hasLabelFor && !hasLabelAncestor) {
                    findings.push({
                        tag: node.tag,
                        line: node.loc.start.line,
                        placeholder,
                        message: `<${node.tag}> 仅有 placeholder「${placeholder}」，缺少 label / aria-label / aria-labelledby 或标签容器`,
                    })
                }
            }
            for (const child of node.children ?? []) {
                walk(child, [...ancestors, node])
            }
            return
        }
        for (const child of node.children ?? []) {
            walk(child, ancestors)
        }
    }
    walk(ast, [])
    return findings
}

/** 把发现汇总为 `file | tag | placeholder` → 计数。 */
export function summarizeFindings(findings, repoRoot = projectRoot) {
    const summary = new Map()
    for (const finding of findings) {
        const key = `${relative(repoRoot, finding.file).split('\\').join('/')}|${finding.tag}|${finding.placeholder}`
        summary.set(key, (summary.get(key) ?? 0) + 1)
    }
    return summary
}

/**
 * 与基线对账。
 *
 * @param {Map<string, number>} actual 当前计数
 * @param {Record<string, number>} baseline 基线计数
 * @returns {{ unregistered: string[], stale: string[] }}
 */
export function compareWithBaseline(actual, baseline) {
    const unregistered = []
    const stale = []
    for (const [key, count] of actual) {
        const allowed = baseline[key] ?? 0
        if (count > allowed) {
            unregistered.push(`${key}（实际 ${count} / 基线 ${allowed}）`)
        }
    }
    for (const [key, allowed] of Object.entries(baseline)) {
        // 计数下降同样是失效：否则基线会留下「同键免费额度」，新增同键命中可被静默放过
        if (!actual.has(key) || actual.get(key) < allowed) {
            stale.push(key)
        }
    }
    return { unregistered, stale }
}

/** 扫描仓库内全部示例，返回原始发现。 */
export function scanExamples(repoRoot = projectRoot) {
    const files = collectExampleFiles(repoRoot)
    const findings = []
    const parseErrors = []
    for (const file of files) {
        const source = readFileSync(file, 'utf8')
        try {
            for (const finding of detectPlaceholderOnlyControls(source, file)) {
                findings.push({ ...finding, file })
            }
        } catch (error) {
            parseErrors.push(`${relative(repoRoot, file)}: ${error instanceof Error ? error.message : String(error)}`)
        }
    }
    return { files, findings, parseErrors }
}

/** 读取基线文件；缺失或损坏时抛出，由调用方 fail-closed。 */
export function readBaseline(file = BASELINE_FILE) {
    if (!existsSync(file)) {
        throw new Error(`基线文件不存在：${file}`)
    }
    try {
        return JSON.parse(readFileSync(file, 'utf8'))
    } catch {
        throw new Error(`基线文件无法解析：${file}`)
    }
}

/** 主流程；返回进程退出码。 */
export function run(repoRoot = projectRoot, { update = false, baselineFile = BASELINE_FILE } = {}) {
    const { files, findings, parseErrors } = scanExamples(repoRoot)
    if (parseErrors.length > 0) {
        console.error('[check-example-field-labels] 示例解析失败：')
        for (const error of parseErrors) {
            console.error(`  - ${error}`)
        }
        return 1
    }

    const actual = summarizeFindings(findings, repoRoot)
    if (update) {
        const sorted = Object.fromEntries([...actual.entries()].sort(([a], [b]) => a.localeCompare(b)))
        writeFileSync(baselineFile, `${JSON.stringify(sorted, null, 4)}\n`)
        console.info(`[check-example-field-labels] 基线已更新：${Object.keys(sorted).length} 条 / 受检 ${files.length} 个示例`)
        return 0
    }

    let baseline
    try {
        baseline = readBaseline(baselineFile)
    } catch (error) {
        console.error(`[check-example-field-labels] ${error instanceof Error ? error.message : String(error)}`)
        return 1
    }

    /** 首个命中位置（file:line），用于直接把新增项指到模板行 */
    const locations = new Map()
    for (const finding of findings) {
        const key = `${relative(repoRoot, finding.file).split('\\').join('/')}|${finding.tag}|${finding.placeholder}`
        if (!locations.has(key)) {
            locations.set(key, `${relative(repoRoot, finding.file)}:${finding.line}`)
        }
    }

    const { unregistered, stale } = compareWithBaseline(actual, baseline)
    if (unregistered.length > 0) {
        console.error('[check-example-field-labels] 新增「仅 placeholder」表单控件：')
        for (const entry of unregistered) {
            const location = locations.get(entry.split('（')[0])
            console.error(`  - ${entry}${location ? ` @ ${location}` : ''}`)
        }
    }
    if (stale.length > 0) {
        console.error('[check-example-field-labels] 基线条目已失效（计数下降或已不存在，请运行 --update 收缩）：')
        for (const key of stale) {
            console.error(`  - ${key}`)
        }
    }
    if (unregistered.length > 0 || stale.length > 0) {
        return 1
    }
    console.info(
        `[check-example-field-labels] OK：受检 ${files.length} 个示例，存量 ${Object.keys(baseline).length} 条基线未增长`,
    )
    return 0
}

if (isDirectExecution(import.meta.url)) {
    process.exitCode = run(projectRoot, { update: process.argv.includes('--update') })
}
