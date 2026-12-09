import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkDir, checkRecord } from './check-archive-round-chains.mjs'

const base = `# 某批次归档（测试）

- 授权：测试

## 1. 交付内容与提交

| 条目 | 交付 | 提交 | Review Gate |
| :--- | :--- | :--- | :--- |
| M1 条目 | 交付 | \`abc123\` | R1 Reject → R2 Reject → R3 待审（归档批次） |
| M2 条目 | 交付 | \`def456\` | R1 Pass |

## 2. 质量门

- 无

## 3.1 本批次 Review Gate

- R1（\`standard\`）：**Reject**。问题 A。
- R2（delta）：**Reject**。问题 B。
`

describe('check-archive-round-chains', () => {
    it('一致时无问题（待审位于已记录最大轮次之后）', () => {
        expect(checkRecord(base)).toEqual([])
    })

    it('轮次结论方向相反时报错', () => {
        const conflicted = base.replace('R1 Reject → R2 Reject → R3 待审', 'R1 Reject → R2 Pass → R3 待审')
        const issues = checkRecord(conflicted)
        expect(issues.join('\n')).toContain('第 2 轮结论不一致')
    })

    it('待审出现在已记录轮次时报错', () => {
        const text = base.replace('R2 Reject → R3 待审', 'R2 待审 → R3 待审')
        const issues = checkRecord(text)
        expect(issues.join('\n')).toContain('第 2 轮标为「待审」')
    })

    it('显式标记的批次行缺少已记录轮次时报错', () => {
        const text = base.replace('R1 Reject → R2 Reject → R3 待审（归档批次）', 'R1 Reject → R3 待审（归档批次）')
        const issues = checkRecord(text)
        expect(issues.join('\n')).toContain('第 2 轮在批次行轮次链中缺失')
    })

    it('无显式标记时回退到唯一含最大轮次的行', () => {
        const text = base.replace('（归档批次）', '（批次）')
        expect(checkRecord(text)).toEqual([])
    })

    it('§3.x 有记录但 §1 无对应链时报错', () => {
        const text = base.replace('R1 Reject → R2 Reject → R3 待审（归档批次）', '')
        const issues = checkRecord(text)
        expect(issues.join('\n')).toContain('§1 表无对应轮次链')
    })

    it('无「本批次 Review Gate」的记录跳过', () => {
        expect(checkRecord('# 无关记录\n\n## 1. 交付\n\n无表格')).toEqual([])
    })

    it('目录扫描：构造矛盾文件时 exit 语义（返回非空问题）', () => {
        const root = mkdtempSync(join(tmpdir(), 'archive-chain-'))
        mkdirSync(join(root, 'docs/design/governance'), { recursive: true })
        writeFileSync(join(root, 'docs/design/governance/x-archive.md'), base.replace('R2 Reject → R3 待审', 'R2 Pass → R3 待审'))
        const issues = checkDir(root)
        rmSync(root, { recursive: true, force: true })
        expect(issues.length).toBeGreaterThan(0)
    })
})
