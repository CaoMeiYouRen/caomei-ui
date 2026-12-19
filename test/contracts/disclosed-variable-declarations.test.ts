import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * 已披露组件钩子的集中声明契约（见 `docs/design/theming.md` §4.2）。
 *
 * 12 个变量在下游覆盖中被点名（见 `docs/design/theming.md` §4.2）。契约：
 * 1. 其中 9 个在 `theme.css` 的基线规则中**集中声明**，取值与组件内回退逐项等价；
 * 2. 三个变量有意不集中声明（登记例外）：
 *    - `--caomei-card-bg`：默认值随变体不同；
 *    - `--caomei-date-picker-max-width`：默认按尺寸档位在组件内给出；
 *    - `--caomei-multi-select-max-width`：默认回退 `--caomei-select-max-width`，根声明会在声明处
 *      求值并锁死，使祖先覆盖 `--caomei-select-max-width`（含 `[data-density='touch']`）不再带动它；
 *      保留组件内回退链 `var(--caomei-multi-select-max-width, var(--caomei-select-max-width))` 即可在消费处求值；
 * 3. 集中声明不改变默认取值——真实计算样式由 `capture:styles` 的 0 差异承担。
 */

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const THEME_CSS = readFileSync(join(REPO_ROOT, 'src', 'styles', 'theme.css'), 'utf8')
const DATE_PICKER = readFileSync(join(REPO_ROOT, 'src', 'components', 'date-picker', 'date-picker.vue'), 'utf8')
const MULTI_SELECT = readFileSync(join(REPO_ROOT, 'src', 'components', 'multi-select', 'multi-select.vue'), 'utf8')

/** 集中声明的 9 个变量与预期默认值（必须与组件内 `var(…, 回退)` 一致）。 */
const DECLARED_DEFAULTS: Record<string, string> = {
    '--caomei-card-border': 'var(--caomei-color-border)',
    '--caomei-card-radius': 'var(--caomei-radius-lg)',
    '--caomei-card-shadow': 'var(--caomei-shadow-sm)',
    '--caomei-data-table-border': 'var(--caomei-color-border)',
    '--caomei-data-table-head-bg': 'var(--caomei-color-bg-elevated)',
    '--caomei-data-table-pagination-justify': 'flex-end',
    '--caomei-avatar-bg': 'var(--caomei-color-bg-elevated)',
    '--caomei-avatar-color': 'var(--caomei-color-text-muted)',
    '--caomei-button-wrap-line-height': '1.25',
}

/** 例外：默认值随变体不同，不能提到根上（会改掉 filled 变体）。 */
const VARIANT_DEPENDENT = '--caomei-card-bg'

/** 例外：默认值按组件尺寸档位声明，不能提到根上。 */
const SIZE_TIER_ONLY = '--caomei-date-picker-max-width'

/** 例外：派生于 `--caomei-select-max-width`，根声明会锁死祖先覆盖。 */
const DERIVED_SELECT_MAX_WIDTH = '--caomei-multi-select-max-width'

function stripComments(css: string): string {
    return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

/** 从 `start` 处找到规则体（花括号配对）；找不到返回 `undefined`。 */
function bodyAfter(css: string, start: number): string | undefined {
    const open = css.indexOf('{', start)
    if (open < 0) {
        return undefined
    }
    let depth = 0
    for (let index = open; index < css.length; index += 1) {
        if (css[index] === '{') {
            depth += 1
        } else if (css[index] === '}') {
            depth -= 1
            if (depth === 0) {
                return css.slice(open + 1, index)
            }
        }
    }
    return undefined
}

const STRIPPED = stripComments(THEME_CSS)
const rootBody = bodyAfter(STRIPPED, STRIPPED.indexOf(':root,'))
const touchStart = STRIPPED.indexOf('[data-density=\'touch\']')
const touchBody = bodyAfter(STRIPPED, touchStart)

function declarationOf(body: string | undefined, property: string): string | undefined {
    if (!body) {
        return undefined
    }
    const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(?:^|[;{\\s])${escaped}\\s*:\\s*([^;]+);`).exec(body)?.[1].trim()
}

describe('已披露组件钩子的集中声明', () => {
    it('基线规则集中声明 9 个钩子且取值不变', () => {
        for (const [property, value] of Object.entries(DECLARED_DEFAULTS)) {
            expect(declarationOf(rootBody, property), `${property} 应在基线规则中集中声明`).toBe(value)
        }
    })

    it('MultiSelect 上限不在根 / 触摸密度块声明，祖先覆盖 select 上限可直接带动', () => {
        expect(declarationOf(rootBody, DERIVED_SELECT_MAX_WIDTH), `${DERIVED_SELECT_MAX_WIDTH} 不得在根上声明`).toBeUndefined()
        expect(declarationOf(touchBody, DERIVED_SELECT_MAX_WIDTH), `${DERIVED_SELECT_MAX_WIDTH} 不得在触摸密度块声明`).toBeUndefined()
        expect(MULTI_SELECT).toContain('max-width: var(--caomei-multi-select-max-width, var(--caomei-select-max-width));')
    })

    it('Card 背景保持变体相关默认（登记例外）', () => {
        expect(declarationOf(rootBody, VARIANT_DEPENDENT), `${VARIANT_DEPENDENT} 不得在根上声明`).toBeUndefined()
        const card = readFileSync(join(REPO_ROOT, 'src', 'components', 'card', 'card.vue'), 'utf8')
        const fallbacks = [...card.matchAll(/background: var\(--caomei-card-bg, (var\([^)]*\))\);/g)].map((match) => match[1])
        expect([...new Set(fallbacks)]).toEqual(['var(--caomei-color-bg)'])
        expect(card, 'filled 专属钩子须回退旧钩子，再回退变体默认').toContain('background: var(--caomei-card-filled-bg, var(--caomei-card-bg, var(--caomei-color-bg-elevated)));')
    })

    it('DatePicker 上限保持尺寸档位声明（登记例外）', () => {
        expect(declarationOf(rootBody, SIZE_TIER_ONLY), `${SIZE_TIER_ONLY} 不得在根上声明`).toBeUndefined()
        expect(declarationOf(touchBody, SIZE_TIER_ONLY)).toBeUndefined()
        expect(DATE_PICKER.match(/--caomei-date-picker-default-width:/g)).toHaveLength(5)
        expect(DATE_PICKER).toContain('max-width: var(--caomei-date-picker-max-width, var(--caomei-date-picker-default-width));')
    })

    it('12 个已披露变量的集合保持登记面', () => {
        const all = [...Object.keys(DECLARED_DEFAULTS), VARIANT_DEPENDENT, SIZE_TIER_ONLY, DERIVED_SELECT_MAX_WIDTH].sort()
        expect(all).toHaveLength(12)
        const source = stripComments(THEME_CSS)
        const missing = Object.keys(DECLARED_DEFAULTS).filter((property) => !source.includes(`${property}:`))
        expect(missing).toEqual([])
    })
})
