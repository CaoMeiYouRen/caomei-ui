import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkMatrixCounts, checkPage, countMatrixRows, projectRoot } from './check-mobile-matrix-counts.mjs'

const ZH = 'docs/guide/mobile-readiness.md'
const EN = 'docs/i18n/en-US/guide/mobile-readiness.md'

const ZH_CONFIG = {
    file: ZH,
    section: /^## 矩阵$/m,
    header: /\|\s*组件\s*\|/,
    basisColumn: '依据',
    total: /当前 \*\*(\d+) 行\*\*/,
    pattern: /\*\*(\d+) 行\*\*有 §3 登记的模式/,
    noRule: /\*\*(\d+) 行\*\*无专属规则/,
    known: /- (\d+) 行(?:「随容器收敛」的组件|无专属窄屏规则)/,
    reconciliation: /已登记 (\d+) 行/,
    noRuleToken: /无专属规则/,
}

const EN_CONFIG = {
    file: EN,
    section: /^## Matrix$/m,
    header: /\|\s*Component\s*\|/,
    basisColumn: 'Source',
    total: /currently \*\*(\d+) rows\*\*/,
    pattern: /\*\*(\d+) rows\*\* carry a §3 pattern/,
    noRule: /\*\*(\d+) rows\*\* have no dedicated rule/,
    known: /- The (\d+) (?:rows without a dedicated rule|"follows the container" rows)/,
    reconciliation: /registers (\d+) rows/,
    noRuleToken: /No dedicated rule/,
}

describe('check-mobile-matrix-counts', () => {
    it('仓库当前中英矩阵计数与表内行数一致', () => {
        expect(checkMatrixCounts()).toEqual([])
    })

    it('只在矩阵段内解析并按表头定位依据列', () => {
        const content = [
            '## 矩阵',
            '',
            '| 组件 | 320 | 依据 |',
            '| --- | --- | --- |',
            '| `a` | x | §3 #1 |',
            '| `b` | x | 无专属规则 |',
            '',
            '## 其它',
            '| `c` | x | 无专属规则 |',
        ].join('\n')

        expect(countMatrixRows(content, ZH_CONFIG)).toEqual({ total: 2, pattern: 1, noRule: 1 })
    })

    it('声明数字与表内不一致时失败', () => {
        const zh = readFileSync(join(projectRoot, ZH), 'utf8')
        const broken = zh.replace(/\*\*(\d+) 行\*\*/, (_, value) => `**${Number(value) - 1} 行**`)

        expect(broken).not.toBe(zh)
        expect(checkPage(broken, ZH_CONFIG).length).toBeGreaterThan(0)
    })

    it('对账句计数漂移时失败', () => {
        const zh = readFileSync(join(projectRoot, ZH), 'utf8')
        const broken = zh.replace(/已登记 (\d+) 行/, (_, value) => `已登记 ${Number(value) - 1} 行`)

        expect(checkPage(broken, ZH_CONFIG)).toEqual(expect.arrayContaining([expect.stringContaining('对账句行数')]))
    })

    it('存在未分类行（模式 + 无规则 ≠ 总数）时失败', () => {
        const zh = readFileSync(join(projectRoot, ZH), 'utf8')
        const broken = zh.replace(/(\| `accordion` \|.*\|) 无专属规则 \|/, '$1 — |')

        expect(checkPage(broken, ZH_CONFIG)).toEqual(expect.arrayContaining([expect.stringContaining('存在未分类行')]))
    })

    it('英文页计数缺失时失败', () => {
        const en = readFileSync(join(projectRoot, EN), 'utf8')
        const broken = en.replace(/and \*\*\d+ rows\*\* have no dedicated rule/, 'and no rule count')

        expect(checkPage(broken, EN_CONFIG)).toEqual(expect.arrayContaining([expect.stringContaining('无专属规则行数')]))
    })
})
