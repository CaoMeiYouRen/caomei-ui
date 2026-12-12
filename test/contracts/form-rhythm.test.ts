import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * Form / FormItem 纵向节奏契约。
 *
 * 契约（见 `docs/design/governance/2026-12-12-phase63-m1-1-form-rhythm-contract.md`）：
 * 1. 标签 → 控件用 `--caomei-form-item-label-gap`，控件 → 消息（及消息之间）用
 *    `--caomei-form-item-message-gap`；
 * 2. 两个分组间距都回退到历史钩子 `--caomei-form-item-gap`，再回退 `--caomei-space-1`
 *    （只设置旧钩子时保持拆分前的统一 4px 节奏）；
 * 3. 标签 / 消息行高分别由 `--caomei-form-item-label-line-height` /
 *    `--caomei-form-item-message-line-height` 控制，默认 1.4；
 * 4. 容器本身不声明 `gap`，避免分段落 margin 与 gap 叠加。
 *
 * happy-dom 不算 scoped CSS，故这里守声明面；默认视觉等价由 `capture:styles` 的
 * `form.*` 采样承担。
 */

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const SOURCE = readFileSync(join(REPO_ROOT, 'src', 'components', 'form', 'form-item.vue'), 'utf8')

export function stripComments(css: string): string {
    return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

/** 取最后一个匹配选择器的规则体（scoped 组件内选择器唯一，末次匹配避免模板类名干扰）。 */
export function ruleBody(css: string, selector: string): string | undefined {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const matches = [...stripComments(css).matchAll(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`, 'g'))]
    return matches.at(-1)?.[1]
}

function declarationOf(body: string | undefined, property: string): string | undefined {
    if (!body) {
        return undefined
    }
    const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(?:^|[;{])\\s*${escaped}\\s*:\\s*([^;]+);`).exec(stripComments(body))?.[1].trim()
}

const LABEL_GAP = 'var(--caomei-form-item-label-gap, var(--caomei-form-item-gap, var(--caomei-space-1)))'
const MESSAGE_GAP = 'var(--caomei-form-item-message-gap, var(--caomei-form-item-gap, var(--caomei-space-1)))'

describe('FormItem 纵向节奏契约', () => {
    it('容器不声明 gap（分段落 margin 独占节奏）', () => {
        const body = ruleBody(SOURCE, '.caomei-form-item')
        expect(body, '缺少 .caomei-form-item 规则').toBeDefined()
        expect(declarationOf(body, 'gap')).toBeUndefined()
    })

    it('标签间距与行高按分组钩子消费，且保留旧钩子回退链', () => {
        const body = ruleBody(SOURCE, '.caomei-form-item__label')
        expect(declarationOf(body, 'margin-block-end')).toBe(LABEL_GAP)
        expect(declarationOf(body, 'line-height')).toBe('var(--caomei-form-item-label-line-height, 1.4)')
    })

    it('消息间距与行高按分组钩子消费，且保留旧钩子回退链', () => {
        const body = ruleBody(SOURCE, '.caomei-form-item__hint,\n.caomei-form-item__error')
        expect(declarationOf(body, 'margin')).toBe(`${MESSAGE_GAP} 0 0`)
        expect(declarationOf(body, 'line-height')).toBe('var(--caomei-form-item-message-line-height, 1.4)')
    })

    it('行高默认值只经由两个分组钩子表达', () => {
        const stripped = stripComments(SOURCE)
        expect(stripped.match(/line-height:\s*var\(--caomei-form-item-(?:label|message)-line-height, 1\.4\)/g)).toHaveLength(2)
        expect(stripped).not.toMatch(/line-height:\s*1\.4/)
    })
})
