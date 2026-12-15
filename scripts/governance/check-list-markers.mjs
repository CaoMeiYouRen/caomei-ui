#!/usr/bin/env node

/**
 * check-list-markers：组件内 `<li>` 默认列表标记守卫。
 *
 * 为什么需要它：2026-12-14 的 TreeVirtualizer 缺陷中，条目实际渲染为 `li` 且父级不是列表容器
 * （虚拟层固定 `div`），浏览器为每个条目画出默认圆点，行内箭头与文案被 marker 挤压，
 * 人工反馈才被发现。该类问题**不会被类型 / lint / 声明式样式守卫拦住**：样式在别的选择器上、
 * 或父级列表容器根本不存在。
 *
 * 判定（T1~T3）：
 * - T1 `marker-risk`——组件模板含 `<li` / `as="li"`，但该组件文件内没有声明 `list-style: none`。
 *   本规则只证明「文件内存在复位声明」，不解析选择器是否命中该 `<li>`；实际应用由组件级 E2E 兜底。
 *   允许由父组件统一复位（Breadcrumb / Menu / Timeline 的 item 子件曾如此），但那会让子件
 *   单独渲染时重新长出 marker；本守卫要求**每个渲染 `li` 的组件自证**，父级复位可保留。
 * - T2 `allowlist-rot`——允许清单反向校验：条目不得为空、必须仍命中受检面；新增须写明理由
 *   （确实需要默认 marker 的语义列表并已由父级 `ol/ul` 复位）。
 * - T3 `scope-narrowed`——受检面下界（组件文件数 / 含 `li` 文件数）与哨兵文件身份断言
 *   （BreadcrumbItem / MenuItem / TimelineItem 必须在受检面内），防受检根被静默收窄。
 *
 * 受检面与边界：
 * - 只扫描 `src/components/** /*.vue`；`docs/examples/**` 的正文列表（需要默认圆点）不在面内。
 * - 通过第三方 primitive 动态渲染 `li` 的组件（`TreeItem` 等）无法由本守卫静态判定，由
 *   `tree-virtualizer.e2e.ts` 等渲染断言兜底；本守卫不宣称覆盖该形态。
 * - 判定按整份 SFC 文本（先剥离 HTML / 行 / 块注释）：`<li` 与 `as="li"` 都计入；复位声明须在
 *   剥离后的文本中出现（`list-style` 或 `list-style-type: none`），注释里的示例不算声明。
 * - 组件由第三方 primitive 以动态标签渲染 `li`（如 `TreeItem`）时无法静态判定，由
 *   `tree-virtualizer.e2e.ts` 等渲染断言兜底；本守卫不宣称覆盖该形态。
 *
 * 用法：
 *   node scripts/governance/check-list-markers.mjs                  # 受检 src/components；有违规 exit 1
 *   node scripts/governance/check-list-markers.mjs --root <dir>     # 仅测试用，跳过下界
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution } from '../shared/cli.mjs'

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

/** 组件文件数下界：当前受检面远高于此，防止 `--root` 被收窄到子目录。 */
export const MIN_COMPONENT_FILES = 150
/** 含 `<li>` 的组件文件数下界（防删除 / 改名后静默失去受检面）。 */
export const MIN_LI_FILES = 8
/** 哨兵：这些文件必须仍命中 `<li>`，且缺失即失败。 */
export const SENTINEL_FILES = [
    'breadcrumb/breadcrumb-item.vue',
    'menu/menu-item.vue',
    'menu/sub-menu.vue',
    'timeline/timeline-item.vue',
]

/** 允许清单（相对 `src/components/`）：确需默认 marker 的文件；当前为空。 */
export const ALLOWED_FILES = []

const LI_RE = /<li(?=[\s/>])|(?<![\w-])as\s*=\s*(?:"li"|'li'|"\s*'li'\s*"|'\s*"li"\s*')/i
const RESET_RE = /list-style(?:-type)?\s*:\s*none/i

/**
 * 剥离 HTML / 行 / 块注释（保留 `https://` 等协议），避免注释中的标记与声明被计入。
 *
 * 逐字符单遍扫描，避免使用多字符正则替换做净化（CodeQL `js/incomplete-multi-character-sanitization`）。
 * 与旧的三段正则替换不同：嵌套 / 未闭合注释按首个分隔符处理；输出不承诺清除删除注释后由相邻字符
 * 重新拼接出的 `<!--` 序列。
 */
export function stripComments(content) {
    let result = ''
    let index = 0
    while (index < content.length) {
        if (content.startsWith('<!--', index)) {
            const end = content.indexOf('-->', index + 4)
            if (end === -1) {
                result += content.slice(index)
                break
            }
            index = end + 3
            continue
        }
        if (content.startsWith('/*', index)) {
            const end = content.indexOf('*/', index + 2)
            if (end === -1) {
                result += content.slice(index)
                break
            }
            index = end + 2
            continue
        }
        if (content.startsWith('//', index) && content[index - 1] !== ':') {
            const end = content.indexOf('\n', index + 2)
            if (end === -1) {
                break
            }
            index = end
            continue
        }
        result += content[index]
        index += 1
    }
    return result
}

function walk(dir) {
    return readdirSync(dir).flatMap((name) => {
        const file = join(dir, name)
        return statSync(file).isDirectory() ? walk(file) : [file]
    })
}

/**
 * 扫描给定组件根，返回违规与受检面读数。
 * @param {string} root 组件根目录（默认仓库 `src/components`）
 */
export function scanListMarkers(root = join(projectRoot, 'src', 'components')) {
    const files = walk(root).filter((file) => file.endsWith('.vue'))
    const liFiles = []
    const violations = []
    for (const file of files) {
        const content = stripComments(readFileSync(file, 'utf8'))
        if (!LI_RE.test(content)) {
            continue
        }
        const key = relative(root, file).split(sep).join('/')
        liFiles.push(key)
        if (!RESET_RE.test(content) && !ALLOWED_FILES.includes(key)) {
            violations.push(key)
        }
    }
    return {
        componentFiles: files.length,
        liFiles,
        violations,
    }
}

/**
 * 规则校验（供 CLI 与测试复用）；root 非默认时跳过下界与哨兵。
 * @param {string} [root]
 */
export function checkListMarkers(root) {
    const explicitRoot = Boolean(root)
    const scanRoot = root ?? join(projectRoot, 'src', 'components')
    const displayRoot = relative(projectRoot, scanRoot).split(sep).join('/') || '.'
    const result = scanListMarkers(scanRoot)
    const errors = []

    for (const file of result.violations) {
        errors.push(`[marker-risk] ${displayRoot}/${file}: 模板渲染 <li> 但未声明 list-style: none（会显示默认圆点）`)
    }

    for (const entry of ALLOWED_FILES) {
        if (!result.liFiles.includes(entry)) {
            errors.push(`[allowlist-rot] 允许清单项 ${entry} 已不在含 <li> 的受检面内，须移除`)
        }
    }

    if (!explicitRoot) {
        if (result.componentFiles < MIN_COMPONENT_FILES) {
            errors.push(`[scope-narrowed] 组件文件数 ${result.componentFiles} < ${MIN_COMPONENT_FILES}`)
        }
        if (result.liFiles.length < MIN_LI_FILES) {
            errors.push(`[scope-narrowed] 含 <li> 的组件文件数 ${result.liFiles.length} < ${MIN_LI_FILES}`)
        }
        for (const sentinel of SENTINEL_FILES) {
            if (!result.liFiles.includes(sentinel)) {
                errors.push(`[sentinel-missing] 哨兵文件 ${sentinel} 未命中 <li>（受检面被收窄？）`)
            }
        }
    }

    return { ...result, errors }
}

function main() {
    const args = process.argv.slice(2)
    const rootIndex = args.indexOf('--root')
    const root = rootIndex === -1 ? undefined : args[rootIndex + 1]
    if (rootIndex !== -1 && !root) {
        console.error('[check-list-markers] --root 需要目录参数')
        process.exit(2)
    }
    if (root !== undefined) {
        if (!statSync(root, { throwIfNoEntry: false })?.isDirectory()) {
            console.error(`[check-list-markers] --root 目录不存在：${root}`)
            process.exit(2)
        }
        console.error('[check-list-markers] --root 模式：跳过受检面下界与哨兵（仅测试用）')
    }
    const known = new Set(rootIndex === -1 ? [] : ['--root', root])
    if (args.some((arg) => !known.has(arg))) {
        console.error('[check-list-markers] 未知参数')
        process.exit(2)
    }
    const result = checkListMarkers(root)
    if (result.errors.length > 0) {
        console.error('[check-list-markers] 失败：')
        for (const error of result.errors) {
            console.error(`  - ${error}`)
        }
        process.exit(1)
    }
    console.info(`[check-list-markers] 通过：${result.componentFiles} 个组件文件，${result.liFiles.length} 个含 <li> 的组件均已声明 list-style: none`)
}

if (isDirectExecution(import.meta.url)) {
    main()
}
