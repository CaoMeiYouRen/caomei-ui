import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * 焦点环消费面契约：迁移完成后所有交互组件统一消费 `--caomei-focus-ring-*`。
 *
 * 四条不变量：
 * 1. 组件样式里不得再出现裸组合 `outline: 2px solid var(--caomei-color-primary)`；
 * 2. 仍保留 `outline: 2px solid <非主色>` 的文件只能是登记的两类深底 / 反色场景（`Message` 关闭按钮、`Image` 预览关闭按钮）；
 * 3. 消费 `var(--caomei-focus-ring-color)` 的文件数不得低于下界（防受检面静默收窄）；
 * 4. `outline-offset` 不得出现无 fallback 的点名写法（`var(--caomei-focus-ring-offset)`）；
 *    仍保留字面量偏移的文件只能是登记的三处（`Message` / `Image` 例外块与 `ButtonGroup` 的组内微调）。
 */

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const COMPONENTS_DIR = join(REPO_ROOT, 'src', 'components')
const LEGACY_OUTLINE = 'outline: 2px solid var(--caomei-color-primary)'
const FOCUS_OUTLINE = 'var(--caomei-focus-ring-color)'
const FOCUS_OFFSET = 'var(--caomei-focus-ring-offset,'

/** 非主色焦点环的登记例外：深底 / 反色场景保留组件自身颜色钩子。 */
const NON_PRIMARY_OUTLINE_ALLOWLIST = ['src/components/message/message.vue', 'src/components/image/image.vue']

/** 仍允许字面量 `outline-offset` 的文件（深底 / 反色例外与组内微调）。 */
const LITERAL_OFFSET_ALLOWLIST = [
    'src/components/message/message.vue',
    'src/components/image/image.vue',
    'src/components/button-group/button-group.vue',
]

function walk(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
        const file = join(dir, name)
        const stat = statSync(file)
        if (stat.isDirectory()) {
            return walk(file)
        }
        return /\.(vue|scss|css)$/.test(name) ? [file] : []
    })
}

const files = walk(COMPONENTS_DIR)
const contents = new Map(files.map((file): [string, string] => [file, readFileSync(file, 'utf8')]))
const repoPath = (file: string): string => relative(REPO_ROOT, file).split(sep).join('/')
const contentOf = (file: string): string => contents.get(file) ?? ''

describe('焦点环消费面', () => {
    it('组件样式不再出现裸主色 outline 组合', () => {
        const offenders = files
            .filter((file) => contentOf(file).includes(LEGACY_OUTLINE))
            .map((file) => repoPath(file))
        expect(offenders).toEqual([])
    })

    it('非主色 outline 只剩登记例外', () => {
        const offenders = files
            .filter((file) => (contentOf(file)).includes('outline: 2px solid '))
            .map((file) => repoPath(file))
            .filter((file) => !NON_PRIMARY_OUTLINE_ALLOWLIST.includes(file))
        expect(offenders).toEqual([])
    })

    it('消费焦点环颜色的组件数不低于下界', () => {
        const consumers = files.filter((file) => contentOf(file).includes(FOCUS_OUTLINE))
        // 旧实测 70；TimeInput / Editable 改用自绘外发光（--caomei-focus-glow）后为 68；下界 68 → 66，余量 2
        expect(consumers.length).toBeGreaterThanOrEqual(66)
    })

    it('外发光消费者数量不低于下界', () => {
        const consumers = files.filter((file) => contentOf(file).includes('var(--caomei-focus-glow)'))
        expect(consumers.length).toBeGreaterThanOrEqual(8)
    })

    it('焦点偏移以统一入口消费并保留组件默认值', () => {
        const consumers = files.filter((file) => contentOf(file).includes(FOCUS_OFFSET))
        expect(consumers.length).toBeGreaterThanOrEqual(65)
        const malformed = files
            .filter((file) => /outline-offset:\s*var\(--caomei-focus-ring-offset\)/.test(contentOf(file)))
            .map((file) => repoPath(file))
        expect(malformed).toEqual([])
        const literalOffsets = files
            .filter((file) => /outline-offset:\s*\d/.test(contentOf(file)))
            .map((file) => repoPath(file))
            .filter((file) => !LITERAL_OFFSET_ALLOWLIST.includes(file))
        expect(literalOffsets).toEqual([])
    })
})
