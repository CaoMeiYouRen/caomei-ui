import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { CaomeiPaginator } from '../../src/components/paginator'

/**
 * Paginator 根节点样式钩子契约（见 `docs/design/governance/2026-12-12-phase63-m2-1-paginator-root-hook.md`）：
 * 1. 宿主传入的 `class` / `style` / `id` / `data-*` 必须落在根 `<nav>` 上；
 * 2. 根基类只声明 `display` / `flex-wrap` / `align-items` / `gap` 四个结构属性——
 *    新增声明必须同步契约与文档，否则下游对根未声明属性（背景 / 边框 / 内边距）的
 *    宿主类规则会突然需要 `!important`。
 *
 * happy-dom 不算布局与 scoped CSS，故这里守**属性落点 + 声明面**；真实渲染由
 * `capture:styles` 的 `size.*` / `tier.*` 采样承担。
 */

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const SOURCE = readFileSync(join(REPO_ROOT, 'src', 'components', 'paginator', 'paginator.vue'), 'utf8')

function stripComments(css: string): string {
    return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

function rootRuleBody(css: string): string | undefined {
    return /(?:^|\n)\.caomei-paginator\s*\{([^}]*)\}/.exec(stripComments(css))?.[1]
}

function declaredProperties(body: string | undefined): string[] {
    if (!body) {
        return []
    }
    return [...body.matchAll(/(?:^|[;{])\s*([a-z-]+)\s*:/g)].map((match) => match[1]).sort()
}

describe('Paginator 根节点样式钩子', () => {
    it('宿主 class / style / id / data-* 全部落在根 nav 上', () => {
        const wrapper = mount(CaomeiPaginator, {
            props: { total: 50 },
            attrs: {
                class: 'host-paginator',
                id: 'host-pager',
                'data-host': 'snippets',
                style: '--caomei-paginator-gap: 12px',
            },
        })
        const root = wrapper.get('.caomei-paginator')
        expect(root.element.tagName).toBe('NAV')
        expect(root.classes()).toContain('host-paginator')
        expect(root.attributes('id')).toBe('host-pager')
        expect(root.attributes('data-host')).toBe('snippets')
        expect(root.attributes('style')).toContain('--caomei-paginator-gap')
        expect(root.attributes('style')).toContain('12px')
    })

    it('根基类只声明四个结构属性', () => {
        const properties = declaredProperties(rootRuleBody(SOURCE))
        expect(properties).toEqual(['align-items', 'display', 'flex-wrap', 'gap'])
    })

    it('根基类不声明背景 / 边框 / 内边距（宿主类无需 !important）', () => {
        const body = rootRuleBody(SOURCE) ?? ''
        for (const property of ['background', 'border', 'padding', 'margin']) {
            expect(body, `根基类不应声明 ${property}`).not.toMatch(new RegExp(`(?:^|[;{\\s])${property}\\s*:`))
        }
    })
})
