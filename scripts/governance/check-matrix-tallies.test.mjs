import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
    auditRecord,
    countHits,
    normalizeLabel,
    parseSections,
    parseSummaryTable,
    projectRoot,
} from './check-matrix-tallies.mjs'

const RECORD = join(projectRoot, 'docs/design/governance/2026-12-10-phase61-m1-1-downstream-visual-feedback.md')

function fixture({ declaredTotal = 4, brand = 4, fix = 0, gap = 0, none = 0, comment = 0, sectionRows = 4, sectionTitle = 4 } = {}) {
    return [
        '# 夹具',
        '',
        `#### 示例库 · \`:deep()\`（${sectionTitle} 行 / 1 组）`,
        '',
        '| 理由码 | 归类 | 目标 | 命中（文件:行） |',
        '| :-: | :-: | :--- | :--- |',
        `| B1 | 品牌化 | \`.caomei-x\` | a.vue:1${sectionRows > 1 ? ',2' : ''}${sectionRows > 2 ? ',3' : ''}${sectionRows > 3 ? ',4' : ''} |`,
        '',
        '### 4.1 按库 / 类别',
        '',
        '| 下游 | 类别 | 命中行 | 品牌化 | 缺陷修补 | 能力缺口 | 不参与判定 | 非规则行 |',
        '| :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: |',
        `| \`示例库\` | \`:deep()\` | ${declaredTotal} | ${brand} | ${fix} | ${gap} | ${none} | ${comment} |`,
        '',
        '### 4.2 判定分布',
        '',
        '| 判定 | 行数 | 说明 |',
        '| :--- | :-: | :--- |',
        `| 下游可自行覆盖 | ${brand} | — |`,
        `| 本仓应改 | ${fix + gap} | — |`,
        `| 无需动作 | ${none + comment} | — |`,
    ].join('\n')
}

describe('check-matrix-tallies', () => {
    it('真实记录：明细与 4.1 / 4.2 一致', () => {
        expect(auditRecord(readFileSync(RECORD, 'utf8'), 'record.md')).toEqual([])
    })

    it('正例夹具通过', () => {
        expect(auditRecord(fixture(), 'fixture.md')).toEqual([])
    })

    it('4.1 汇总与明细不符时报告', () => {
        const issues = auditRecord(fixture({ declaredTotal: 9, brand: 9 }), 'fixture.md')
        expect(issues.some((issue) => issue.includes('明细实计'))).toBe(true)
    })

    it('归类列与明细不符时报告', () => {
        const issues = auditRecord(fixture({ fix: 1, brand: 3 }), 'fixture.md')
        expect(issues.some((issue) => issue.includes('品牌化'))).toBe(true)
    })

    it('小节标题行数与明细不符时报告', () => {
        const issues = auditRecord(fixture({ sectionTitle: 7 }), 'fixture.md')
        expect(issues.some((issue) => issue.includes('标题声明'))).toBe(true)
    })

    it('4.2 求和与命中总数不符时报告', () => {
        const issues = auditRecord(fixture({ comment: 5 }), 'fixture.md')
        expect(issues.some((issue) => issue.includes('4.2'))).toBe(true)
    })

    it('明细小节在 4.1 缺行时报告', () => {
        const text = fixture().replace(/\| `示例库` \| `:deep\(\)` \|.*\n/, '')
        expect(auditRecord(text, 'fixture.md')).not.toEqual([])
    })

    it('合计行加粗数字仍参与校验（不得静默跳过）', () => {
        const text = fixture()
            .replace('| 下游 | 类别 | 命中行 | 品牌化 | 缺陷修补 | 能力缺口 | 不参与判定 | 非规则行 |\n| :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: |\n',
                '| 下游 | 类别 | 命中行 | 品牌化 | 缺陷修补 | 能力缺口 | 不参与判定 | 非规则行 |\n| :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: |\n| **合计** | — | **4** | **3** | **0** | **0** | **0** | **0** |\n')
        const issues = auditRecord(text, 'fixture.md')
        expect(issues.some((issue) => issue.includes('合计行'))).toBe(true)
    })

    it('整张 4.1 缺失时报错（不得静默通过）', () => {
        const text = fixture().replace(/### 4\.1 按库 \/ 类别[\s\S]*?(?=### 4\.2)/, '')
        const issues = auditRecord(text, 'fixture.md')
        expect(issues.some((issue) => issue.includes('缺少「### 4.1'))).toBe(true)
    })

    it('计数工具：多文件多行号与带方括号路径', () => {
        expect(countHits('a.vue:1,2；pages/n/[id].vue:9')).toBe(3)
    })

    it('标签归一化：库 · 类别 与 库 / 类别 等价', () => {
        expect(normalizeLabel('`momei` · `:deep()`')).toBe('momei / :deep()')
        expect(normalizeLabel('`momei` / `:deep()`')).toBe('momei / :deep()')
    })

    it('解析器：小节与汇总表都能读出', () => {
        const text = fixture()
        expect(parseSections(text)).toHaveLength(1)
        expect(parseSummaryTable(text, '### 4.1 按库 / 类别').length).toBeGreaterThan(1)
    })
})
