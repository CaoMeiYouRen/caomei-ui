import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkDir, checkMarkdown, isInScope } from './check-docs-table-columns.mjs'

describe('check-docs-table-columns', () => {
    it('列数一致时无问题', () => {
        expect(checkMarkdown('| a | b |\n| :-: | :-: |\n| 1 | 2 |\n')).toEqual([])
    })

    it('多出单元格时报错', () => {
        const issues = checkMarkdown('| a | b |\n| :-: | :-: |\n| 1 | 2 | 3 |\n', 'x.md')
        expect(issues).toHaveLength(1)
        expect(issues[0]).toContain('x.md:3')
        expect(issues[0]).toContain('表头 2 列 / 本行 3 列')
    })

    it('缺少单元格时报错', () => {
        expect(checkMarkdown('| a | b | c |\n| :-: | :-: | :-: |\n| 1 | 2 |\n')).toHaveLength(1)
    })

    it('转义管道不参与切分', () => {
        expect(checkMarkdown('| a | b |\n| :-: | :-: |\n| `x \\| y` | 2 |\n')).toEqual([])
    })

    it('围栏代码块内的表格不检查', () => {
        expect(checkMarkdown('```\n| a | b |\n| :-: | :-: |\n| 1 | 2 | 3 |\n```\n')).toEqual([])
    })
})

describe('check-docs-table-columns scope', () => {
    it('isInScope 覆盖规划活载体与 2026-12 记录，排除 recurring 与旧记录', () => {
        expect(isInScope('/repo/docs/plan/todo.md')).toBe(true)
        expect(isInScope('/repo/docs/plan/recurring.md')).toBe(false)
        expect(isInScope('/repo/docs/design/governance/2026-12-10-x.md')).toBe(true)
        expect(isInScope('/repo/docs/design/governance/2026-11-30-x.md')).toBe(false)
    })

    it('受检面低于下界时报 scope-narrowed 且 exit 语义成立', () => {
        const root = mkdtempSync(join(tmpdir(), 'table-scope-'))
        mkdirSync(join(root, 'docs/plan'), { recursive: true })
        writeFileSync(join(root, 'docs/plan/todo.md'), '| a | b |\n| :-: | :-: |\n| 1 | 2 |\n')
        const issues = checkDir(root, { minFiles: 2, required: [] })
        rmSync(root, { recursive: true, force: true })
        expect(issues.join('\n')).toContain('scope-narrowed')
    })
})
