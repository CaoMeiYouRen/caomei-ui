import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * 高使用面移动端窄屏边界契约（SelectButton 长标签 / Slider 极窄容器）。
 *
 * happy-dom 无布局引擎、也不算 scoped CSS，故此处只守声明面；真实几何由
 * `test/e2e/responsive.e2e.ts`（`#wrap-select-button-long` / `#wrap-slider-narrow`）在真实 Chromium 中守卫：
 * - SelectButton `≤768` 档允许超长选项在段内折行，且根 / 段均受 `max-width: 100%` 约束，
 *   不再把根盒子撑宽造成页面横向溢出；
 * - Slider 水平默认最小宽收敛为 `min(120px, 100%)`，极窄容器随容器收敛（显式
 *   `--caomei-slider-min-width` 覆盖仍生效）。
 */

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const SELECT_BUTTON = readFileSync(join(REPO_ROOT, 'src', 'components', 'select-button', 'select-button.vue'), 'utf8')
const SLIDER = readFileSync(join(REPO_ROOT, 'src', 'components', 'slider', 'slider.vue'), 'utf8')

function stripComments(css: string): string {
    return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

function declarationOf(body: string, property: string): string | undefined {
    const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(?:^|[;{])\\s*${escaped}\\s*:\\s*([^;]+);`).exec(stripComments(body))?.[1].trim()
}

/** 取 `≤768` 媒体块内指定选择器的规则体 */
function narrowRule(source: string, selector: string): string | undefined {
    const media = /@media\s*\(width\s*<=\s*768px\)\s*\{([\s\S]*?)\n\}/.exec(stripComments(source))?.[1]
    if (!media) {
        return undefined
    }
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`).exec(media)?.[1]
}

describe('移动端窄屏边界契约', () => {
    it('SelectButton ≤768 档：根与段均受容器宽约束，超长标签允许段内折行', () => {
        const root = narrowRule(SELECT_BUTTON, '.caomei-select-button')
        const item = narrowRule(SELECT_BUTTON, '.caomei-select-button__item')

        expect(declarationOf(root ?? '', 'max-width')).toBe('100%')
        expect(declarationOf(root ?? '', 'flex-wrap')).toBe('wrap')
        expect(declarationOf(item ?? '', 'min-width')).toBe('0')
        expect(declarationOf(item ?? '', 'max-width')).toBe('100%')
        expect(declarationOf(item ?? '', 'white-space')).toBe('normal')
        expect(declarationOf(item ?? '', 'overflow-wrap')).toBe('anywhere')
    })

    it('SelectButton 桌面（>768）仍保持单行不换行与等宽分段', () => {
        const baseItem = /^\s*\.caomei-select-button__item\s*\{([^}]*)\}/m.exec(stripComments(SELECT_BUTTON))?.[1]
        expect(declarationOf(baseItem ?? '', 'white-space')).toBe('nowrap')
        expect(declarationOf(baseItem ?? '', 'flex')).toBe('1 1 0')
    })

    it('Slider 水平默认最小宽为 min(120px, 100%)，且保留变量覆盖钩子', () => {
        const base = /^\s*\.caomei-slider\s*\{([^}]*)\}/m.exec(stripComments(SLIDER))?.[1]
        expect(declarationOf(base ?? '', 'min-width')).toBe('var(--caomei-slider-min-width, min(120px, 100%))')
    })
})
