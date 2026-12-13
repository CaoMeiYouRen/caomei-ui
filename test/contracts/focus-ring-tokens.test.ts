import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * 焦点环 token 契约（声明层）。
 *
 * 五条不变量：
 * 1. `theme.css` 的 `:root` 必须声明 width / style / color 三个 token，且默认值与设计规范一致；
 * 2. `color` 以 `var(--caomei-color-primary)` 表达，预设只改主色即可整体换色；
 * 3. `--caomei-focus-ring-offset` **不得在 `theme.css` 任何位置声明**——根上一旦有同名变量，
 *    组件的 `var(--caomei-focus-ring-offset, <本组件默认>)` 永远取不到 fallback，
 *    内嵌组件的负偏移会被压平并造成描边被父级裁切。它只是「覆盖了才生效」的钩子。
 * 4. `--caomei-focus-ring-color` 须在暗色块与「跟随系统」块内随主色重算，
 *    否则嵌套暗色子树会取到根上的亮色主色。
 * 5. `--caomei-focus-glow` 与 `color` 同口径，同样在暗色块与「跟随系统」块内重算；
 *    子树局部改主色时需同层一并重设（自定义属性在声明处求值）。
 *
 * 预设文件不得重复声明焦点环 token；消费面由 `focus-ring-consumption.test.ts`（随逐组件迁移交付）锁定。
 */

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const THEME_CSS = join(REPO_ROOT, 'src', 'styles', 'theme.css')
const PRESETS_DIR = join(REPO_ROOT, 'src', 'styles', 'presets')

const ROOT_TOKENS: Record<string, string> = {
    '--caomei-focus-glow': '0 0 0 2px color-mix(in srgb, var(--caomei-color-primary) 20%, transparent)',
    '--caomei-focus-ring-width': '2px',
    '--caomei-focus-ring-style': 'solid',
    '--caomei-focus-ring-color': 'var(--caomei-color-primary)',
}

/** 去掉注释，避免「注释里的同名声明」造成假绿 / 假红。 */
function stripComments(css: string): string {
    return css.replaceAll(/\/\*[\s\S]*?\*\//g, '')
}

/** 取以 `:root` 开头的规则块（允许 `:root, [data-preset='minimal']` 形式的选择器列表）。 */
function rootBlock(css: string): string {
    const match = /(^|\n):root\b/.exec(css)
    if (!match) {
        return ''
    }
    const start = css.indexOf('{', match.index)
    let depth = 0
    for (let index = start; index < css.length; index += 1) {
        if (css[index] === '{') {
            depth += 1
        } else if (css[index] === '}') {
            depth -= 1
            if (depth === 0) {
                return css.slice(start + 1, index)
            }
        }
    }
    return ''
}

function readTokenValue(css: string, token: string): string | null {
    const escaped = token.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const match = new RegExp(`${escaped}\\s*:\\s*([^;]+);`).exec(css)
    return match ? match[1].trim() : null
}

describe('焦点环 token 声明', () => {
    const theme = stripComments(readFileSync(THEME_CSS, 'utf8'))
    const root = rootBlock(theme)

    for (const [token, expected] of Object.entries(ROOT_TOKENS)) {
        it(`${token} 在 :root 声明默认值 ${expected}`, () => {
            expect(readTokenValue(root, token)).toBe(expected)
        })
    }

    it('color 跟随主色，不写死品牌色值', () => {
        expect(readTokenValue(root, '--caomei-focus-ring-color')).toBe('var(--caomei-color-primary)')
    })

    it('暗色块与跟随系统块内重算焦点环颜色', () => {
        const darkBlock = theme.slice(theme.indexOf(':is(.dark, [data-theme=\'dark\'])'))
        expect(darkBlock.slice(0, darkBlock.indexOf('\n}\n'))).toContain('--caomei-focus-ring-color: var(--caomei-color-primary)')
        expect(theme.match(/--caomei-focus-ring-color:\s*var\(--caomei-color-primary\)/g)).toHaveLength(3)
    })

    it('暗色块与跟随系统块内重算外发光，嵌套暗色子树仍跟随主色', () => {
        const pattern = /--caomei-focus-glow:\s*0 0 0 2px color-mix\(in srgb, var\(--caomei-color-primary\) 20%, transparent\)/g
        const darkBlock = theme.slice(theme.indexOf(':is(.dark, [data-theme=\'dark\'])'))
        expect(darkBlock.slice(0, darkBlock.indexOf('\n}\n'))).toContain('--caomei-focus-glow: 0 0 0 2px color-mix(in srgb, var(--caomei-color-primary) 20%, transparent)')
        const autoBlock = theme.slice(theme.indexOf('prefers-color-scheme: dark'))
        expect(autoBlock.slice(0, autoBlock.indexOf('\n}\n'))).toContain('--caomei-focus-glow: 0 0 0 2px color-mix(in srgb, var(--caomei-color-primary) 20%, transparent)')
        expect(theme.match(pattern)).toHaveLength(3)
    })

    it('全文不声明 offset（否则组件的 fallback 恒不可达）', () => {
        expect(/--caomei-focus-ring-offset\s*:/.test(theme)).toBe(false)
        expect(/@property\s+--caomei-focus-ring-offset\b/i.test(theme)).toBe(false)
    })

    it('其它基础样式文件也不声明 offset', () => {
        const offenders = readdirSync(join(REPO_ROOT, 'src', 'styles'))
            .filter((name) => name.endsWith('.css'))
            .filter((name) => {
                const css = stripComments(readFileSync(join(REPO_ROOT, 'src', 'styles', name), 'utf8'))
                return /--caomei-focus-ring-offset\s*:/.test(css) || /@property\s+--caomei-focus-ring-offset\b/i.test(css)
            })
        expect(offenders).toEqual([])
    })

    it('预设文件不重复声明焦点环 token', () => {
        const offenders = readdirSync(PRESETS_DIR)
            .filter((name) => name.endsWith('.css'))
            .filter((name) => {
                const css = stripComments(readFileSync(join(PRESETS_DIR, name), 'utf8'))
                return /--caomei-focus-(ring-(width|style|color|offset)|glow)\s*:/.test(css)
            })
        expect(offenders).toEqual([])
    })
})
