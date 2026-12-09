import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import {
    INDEX_FILE,
    REVIEW_GATE_ADJACENT_LOWER_BOUND,
    REVIEW_GATE_POINTER_LOWER_BOUND,
    checkGovernanceIndex,
    collectCandidateRangeIssues,
    collectIndexEntries,
    collectMarkdownFiles,
    collectPlanningPointerIssues,
    collectRecordFiles,
    collectReviewGatePointerIssues,
    collectTrailingIdentifiers,
    resolveLinkTarget,
    resolveTargetRoot,
    runGovernanceRecordsCheck,
} from './check-governance-records.mjs'

/** 自工作目录向上定位仓库根（以 `.github/skills` 为锚点）。 */
function resolveRepoRoot() {
    let dir = process.cwd()
    while (!existsSync(join(dir, '.github/skills'))) {
        const parent = dirname(dir)
        if (parent === dir) {
            throw new Error('未能定位仓库根目录')
        }
        dir = parent
    }
    return dir
}

const PROJECT_ROOT = resolveRepoRoot()
const SCRIPT_PATH = join(PROJECT_ROOT, 'scripts/governance/check-governance-records.mjs')

const tempDirs = []

afterAll(() => {
    for (const dir of tempDirs) {
        rmSync(dir, { recursive: true, force: true })
    }
})

/** 构造最小仓库夹具，返回仓库根目录。 */
function createFixture(files) {
    const dir = mkdtempSync(join(tmpdir(), 'check-governance-records-'))
    tempDirs.push(dir)
    for (const [relativePath, content] of Object.entries(files)) {
        const file = join(dir, relativePath)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, content)
    }
    return dir
}

const INDEX_WITH_ENTRY = '# 治理索引\n\n## 当前条目\n\n- [记录甲](./record-a.md)：说明\n'
const RECORD_A = '# 记录甲\n\n正文。\n'

describe('collectRecordFiles', () => {
    it('收录治理记录目录下的 md 并排除索引自身', () => {
        const root = createFixture({
            '.github/keep': '',
            'docs/design/governance/index.md': INDEX_WITH_ENTRY,
            'docs/design/governance/record-a.md': RECORD_A,
            'docs/design/governance/experience-archive.md': '# 经验归档\n',
            'docs/design/governance/nested/record-c.md': '# 记录丙\n',
        })
        expect(collectRecordFiles(root)).toEqual([
            'docs/design/governance/experience-archive.md',
            'docs/design/governance/record-a.md',
        ])
    })

    it('目录缺失时返回空列表（由上层判为 missing-index / empty-record-set）', () => {
        const root = createFixture({ '.github/keep': '' })
        expect(collectRecordFiles(root)).toEqual([])
    })
})

describe('collectIndexEntries', () => {
    it('只收录解析后位于治理记录目录内的链接，并给出行号', () => {
        const root = createFixture({
            '.github/keep': '',
            'docs/design/governance/index.md': [
                '# 治理索引',
                '',
                '- [记录甲](./record-a.md)',
                '- [外部](https://example.com/record.md)',
                '- [规范](../../standards/planning.md)',
                '- [锚点](#当前条目)',
            ].join('\n'),
            'docs/design/governance/record-a.md': RECORD_A,
        })
        const { indexExists, entries } = collectIndexEntries(root)
        expect(indexExists).toBe(true)
        expect(entries).toEqual([expect.objectContaining({ target: 'docs/design/governance/record-a.md', line: 3 })])
    })

    it('排除治理目录下的嵌套路径（记录目录为平铺结构）', () => {
        const root = createFixture({
            '.github/keep': '',
            'docs/design/governance/index.md': '# 治理索引\n\n- [记录甲](./record-a.md)\n- [嵌套](./nested/record-c.md)\n',
            'docs/design/governance/record-a.md': RECORD_A,
            'docs/design/governance/nested/record-c.md': '# 记录丙\n',
        })
        const { entries } = collectIndexEntries(root)
        expect(entries.map((entry) => entry.target)).toEqual(['docs/design/governance/record-a.md'])
        expect(checkGovernanceIndex(root)).toEqual([])
    })
})

describe('checkGovernanceIndex', () => {
    it('记录文件未被索引收录时判 missing-from-index', () => {
        const root = createFixture({
            '.github/keep': '',
            'docs/design/governance/index.md': INDEX_WITH_ENTRY,
            'docs/design/governance/record-a.md': RECORD_A,
            'docs/design/governance/record-b.md': '# 记录乙\n',
        })
        expect(checkGovernanceIndex(root).map((issue) => issue.type)).toEqual(['missing-from-index'])
        expect(checkGovernanceIndex(root)[0].message).toContain('record-b.md')
    })

    it('索引指向不存在的记录文件时判 dangling-index-entry', () => {
        const root = createFixture({
            '.github/keep': '',
            'docs/design/governance/index.md': '# 治理索引\n\n- [记录甲](./record-a.md)\n- [已删](./gone.md)\n',
            'docs/design/governance/record-a.md': RECORD_A,
        })
        const issues = checkGovernanceIndex(root)
        expect(issues).toHaveLength(1)
        expect(issues[0]).toMatchObject({ type: 'dangling-index-entry', line: 4 })
    })

    it('索引缺失、记录集为空与索引无链接分别判为对应问题（拒绝空扫描通过）', () => {
        const missingIndex = createFixture({ '.github/keep': '', 'docs/design/governance/record-a.md': RECORD_A })
        expect(checkGovernanceIndex(missingIndex).map((issue) => issue.type)).toEqual(['missing-index'])

        const emptyRecords = createFixture({ '.github/keep': '', 'docs/design/governance/index.md': INDEX_WITH_ENTRY })
        expect(checkGovernanceIndex(emptyRecords).map((issue) => issue.type)).toEqual(['empty-record-set'])

        const emptyIndex = createFixture({
            '.github/keep': '',
            'docs/design/governance/index.md': '# 治理索引\n\n暂无条目。\n',
            'docs/design/governance/record-a.md': RECORD_A,
        })
        expect(checkGovernanceIndex(emptyIndex).map((issue) => issue.type)).toEqual(['empty-index'])
    })

    it('索引与记录集合一致时零问题', () => {
        const root = createFixture({
            '.github/keep': '',
            'docs/design/governance/index.md': INDEX_WITH_ENTRY,
            'docs/design/governance/record-a.md': RECORD_A,
        })
        expect(checkGovernanceIndex(root)).toEqual([])
    })
})

describe('collectPlanningPointerIssues', () => {
    const PLAN_FILES = {
        'docs/plan/todo.md': '# 待办事项\n\n## 当前阶段\n\n### Phase 12：进行中\n',
        'docs/plan/todo-archive.md': '# 待办归档\n\n## Phase 10：国际化与移动端适配\n',
    }

    it('链接文字含阶段编号而目标已无该标识时判失效指针', () => {
        const root = createFixture({
            '.github/keep': '',
            ...PLAN_FILES,
            'docs/design/governance/r.md': '登记为 [Phase 10](../../plan/todo.md)。\n',
        })
        const issues = collectPlanningPointerIssues(root)
        expect(issues).toEqual([
            expect.objectContaining({
                type: 'stale-planning-pointer',
                file: 'docs/design/governance/r.md',
                line: 1,
            }),
        ])
        expect(issues[0].message).toContain('Phase 10')
    })

    it('改指归档后零问题', () => {
        const root = createFixture({
            '.github/keep': '',
            ...PLAN_FILES,
            'docs/design/governance/r.md': '登记为 [Phase 10](../../plan/todo-archive.md)。\n',
        })
        expect(collectPlanningPointerIssues(root)).toEqual([])
    })

    it('链接文字无规划标识、目标非规划载体、标识当前仍存在时均不判', () => {
        const root = createFixture({
            '.github/keep': '',
            ...PLAN_FILES,
            'docs/design/governance/a.md': '见 [待办事项](../../plan/todo.md) 的状态段。\n',
            'docs/design/governance/b.md': '见 [Phase 10](../../standards/planning.md) 的写法。\n',
            'docs/design/governance/c.md': '见 [Phase 12](../../plan/todo.md) 的条目表。\n',
        })
        expect(collectPlanningPointerIssues(root)).toEqual([])
    })

    it('兼容省略 .md 的链接写法', () => {
        const root = createFixture({
            '.github/keep': '',
            ...PLAN_FILES,
            'docs/design/governance/r.md': '登记为 [Phase 10](../../plan/todo)。\n',
        })
        expect(collectPlanningPointerIssues(root)).toHaveLength(1)
    })

    it('兼容带 title 的链接写法', () => {
        const root = createFixture({
            '.github/keep': '',
            ...PLAN_FILES,
            'docs/design/governance/r.md': '登记为 [Phase 10](../../plan/todo.md "标题")。\n',
        })
        expect(collectPlanningPointerIssues(root)).toHaveLength(1)
    })
})

describe('链接闭合符后紧邻编号（机检盲区扩展）', () => {
    const PLAN_FILES = {
        'docs/plan/todo.md': '# 待办事项\n\n## 当前阶段\n\n### Phase 16：进行中\n',
        'docs/plan/todo-archive.md': '# 待办归档\n\n## Phase 12：发布就绪\n',
    }

    it('collectTrailingIdentifiers 只取同一行紧邻标识并允许分隔符', () => {
        expect(collectTrailingIdentifiers('x) Phase 12', 2)).toEqual(['Phase 12'])
        expect(collectTrailingIdentifiers('x)）:：,，Phase 11 ｜ y', 2)).toEqual(['Phase 11'])
        expect(collectTrailingIdentifiers('x) M6-8。', 2)).toEqual(['M6-8'])
    })

    it('表格单元格与加粗的紧邻形态也提取', () => {
        expect(collectTrailingIdentifiers('x) | Phase 12 |', 2)).toEqual(['Phase 12'])
        expect(collectTrailingIdentifiers('x) **Phase 12**', 2)).toEqual(['Phase 12'])
    })

    it('散文（非紧邻）与下一行不提取', () => {
        expect(collectTrailingIdentifiers('x) 见 Phase 12 段', 2)).toEqual([])
        expect(collectTrailingIdentifiers('x)\nPhase 12', 2)).toEqual([])
    })

    it('载体名链接 + 闭合符后紧邻编号：目标已无该编号时判失效', () => {
        const root = createFixture({
            '.github/keep': '',
            ...PLAN_FILES,
            'docs/design/governance/r.md': '关联：[待办事项](../../plan/todo.md) Phase 12 ｜ 其它\n',
        })
        const issues = collectPlanningPointerIssues(root)
        expect(issues).toHaveLength(1)
        expect(issues[0].message).toContain('Phase 12')
    })

    it('改指归档后零问题（紧邻形态）', () => {
        const root = createFixture({
            '.github/keep': '',
            ...PLAN_FILES,
            'docs/design/governance/r.md': '关联：[待办事项归档](../../plan/todo-archive.md) Phase 12 ｜ 其它\n',
        })
        expect(collectPlanningPointerIssues(root)).toEqual([])
    })

    it('链接文字与紧邻标识同时命中时一并核验', () => {
        const root = createFixture({
            '.github/keep': '',
            ...PLAN_FILES,
            'docs/design/governance/r.md': '见 [Phase 12](../../plan/todo-archive.md) M6-8 段。\n',
        })
        const issues = collectPlanningPointerIssues(root)
        expect(issues).toHaveLength(1)
        expect(issues[0].message).toContain('M6-8')
    })
})

describe('resolveLinkTarget', () => {
    it('外部链接、站内锚点与站点根路径返回 null', () => {
        const root = createFixture({ '.github/keep': '', 'docs/a.md': '# a\n' })
        expect(resolveLinkTarget(root, 'docs/a.md', 'https://example.com/x.md')).toBeNull()
        expect(resolveLinkTarget(root, 'docs/a.md', '#anchor')).toBeNull()
        expect(resolveLinkTarget(root, 'docs/a.md', '/guide/x')).toBeNull()
    })

    it('解析相对链接并兼容省略 .md', () => {
        const root = createFixture({
            '.github/keep': '',
            'docs/a.md': '# a\n',
            'docs/b.md': '# b\n',
        })
        expect(resolveLinkTarget(root, 'docs/a.md', './b.md')).toBe('docs/b.md')
        expect(resolveLinkTarget(root, 'docs/a.md', './b')).toBe('docs/b.md')
    })

    it('越出仓库根与目标不存在时返回 null', () => {
        const root = createFixture({ '.github/keep': '', 'docs/a.md': '# a\n' })
        expect(resolveLinkTarget(root, 'docs/a.md', '../../outside.md')).toBeNull()
        expect(resolveLinkTarget(root, 'docs/a.md', './missing.md')).toBeNull()
    })
})

describe('resolveTargetRoot', () => {
    it('未传参时回退到默认根目录', () => {
        expect(resolveTargetRoot(undefined, '/repo')).toEqual({ root: '/repo', error: null })
    })

    it('未知参数与非法目录按错误返回，不静默放行', () => {
        expect(resolveTargetRoot('--verbose').error).toContain('不支持的参数')
        expect(resolveTargetRoot(join(tmpdir(), 'missing-root-xyz')).error).toContain('不是仓库根')
    })

    it('含 .github/ 的目录被接受', () => {
        const repoRoot = createFixture({ '.github/agents/reviewer.agent.md': '# agent' })
        expect(resolveTargetRoot(repoRoot, '/repo')).toEqual({ root: repoRoot, error: null })
    })
})

describe('CLI 退出码', () => {
    it('非法目标目录按失败退出', () => {
        const missing = spawnSync(process.execPath, [SCRIPT_PATH, join(tmpdir(), 'missing-root-xyz')], { encoding: 'utf8' })
        expect(missing.status).toBe(1)
        expect(missing.stderr).toContain('不是仓库根')

        const unknownFlag = spawnSync(process.execPath, [SCRIPT_PATH, '--verbose'], { encoding: 'utf8' })
        expect(unknownFlag.status).toBe(1)
        expect(unknownFlag.stderr).toContain('不支持的参数')
    })

    it('存在失效指针时 exit 1，并在 stderr 报出类型与修复方向', () => {
        const root = createFixture({
            '.github/keep': '',
            'docs/plan/todo.md': '# 待办事项\n\n## 当前阶段\n',
            'docs/design/governance/index.md': INDEX_WITH_ENTRY,
            'docs/design/governance/record-a.md': '登记为 [Phase 10](../../plan/todo.md)。\n',
        })
        const result = spawnSync(process.execPath, [SCRIPT_PATH, root], { encoding: 'utf8' })
        expect(result.status).toBe(1)
        expect(result.stderr).toContain('stale-planning-pointer')
        expect(result.stderr).toContain('修复方向')
    })

    it('索引与指针均无问题时 exit 0 并打印通过信息', () => {
        const root = createFixture({
            '.github/keep': '',
            'docs/design/governance/index.md': INDEX_WITH_ENTRY,
            'docs/design/governance/record-a.md': RECORD_A,
        })
        const result = spawnSync(process.execPath, [SCRIPT_PATH, root], { encoding: 'utf8' })
        expect(result.status).toBe(0)
        expect(result.stdout).toContain('OK')
    })
})

describe('索引结论指针章节号机检（复发转机检，双规则）', () => {
    const noBound = { lowerBound: 0, adjacentLowerBound: 0 }

    it('RG 邻近指针命中 Review Gate 节时不报错', () => {
        const root = createFixture({
            [INDEX_FILE]: '# 治理索引\n\n## 当前条目\n\n- [记录甲](./record-a.md)：说明。**Review Gate**：结论见该记录 §7。\n',
            'docs/design/governance/record-a.md': '# 记录甲\n\n## 6. 规模\n\n## 7. Review Gate\n\n- 结论：Pass\n',
        })
        const { issues, pointers, adjacent, entries } = collectReviewGatePointerIssues(root, noBound)
        expect(issues).toEqual([])
        expect(pointers).toBe(1)
        expect(adjacent).toBe(1)
        expect(entries).toBe(1)
    })

    it('长式条目同样受检：RG 字样相距数百字符仍计为受检指针', () => {
        const filler = '中长期记录摘述。'.repeat(40)
        const root = createFixture({
            [INDEX_FILE]: `# 治理索引\n\n## 当前条目\n\n- [记录甲](./record-a.md)：**Review Gate**：R1 收口内容。${filler}（结论见该记录 §7）\n`,
            'docs/design/governance/record-a.md': '# 记录甲\n\n## 6. 长期任务\n\n## 7. Review Gate\n\n- 结论：Pass\n',
        })
        const { issues, pointers, adjacent } = collectReviewGatePointerIssues(root, noBound)
        expect(issues).toEqual([])
        expect(pointers).toBe(1)
        expect(adjacent).toBe(0)
    })

    it('长式条目指向不存在的章节号时判失败（负向对照）', () => {
        const filler = '中长期记录摘述。'.repeat(40)
        const root = createFixture({
            [INDEX_FILE]: `# 治理索引\n\n## 当前条目\n\n- [记录甲](./record-a.md)：**Review Gate**：R1 收口内容。${filler}（结论见该记录 §9）\n`,
            'docs/design/governance/record-a.md': '# 记录甲\n\n## 7. Review Gate\n\n- 结论：Pass\n',
        })
        const { issues } = collectReviewGatePointerIssues(root, noBound)
        expect(issues).toHaveLength(1)
        expect(issues[0].type).toBe('rg-pointer-section-missing')
    })

    it('标题含 Review Gate 的具名小节（「Review Gate 记录」形态）同样算命中', () => {
        const root = createFixture({
            [INDEX_FILE]: '# 治理索引\n\n## 当前条目\n\n- [记录乙](./record-b.md)：**Review Gate**：见该记录 §9。\n',
            'docs/design/governance/record-b.md': '# 记录乙\n\n## 8. 质量门\n\n## 9. Review Gate 记录\n',
        })
        expect(collectReviewGatePointerIssues(root, noBound).issues).toEqual([])
    })

    it('RG 邻近指针指向非 Review Gate 节时判失败（负向对照）', () => {
        const root = createFixture({
            [INDEX_FILE]: '# 治理索引\n\n## 当前条目\n\n- [记录甲](./record-a.md)：**Review Gate**：结论见该记录 §6。\n',
            'docs/design/governance/record-a.md': '# 记录甲\n\n## 6. 登记状态\n\n## 7. Review Gate\n',
        })
        const { issues } = collectReviewGatePointerIssues(root, noBound)
        expect(issues).toHaveLength(1)
        expect(issues[0].type).toBe('rg-pointer-section-mismatch')
        expect(issues[0].line).toBe(5)
        expect(issues[0].message).toContain('§6')
        expect(issues[0].message).toContain('§7')
    })

    it('目标记录无 Review Gate 节时判失败（负向对照）', () => {
        const root = createFixture({
            [INDEX_FILE]: '# 治理索引\n\n## 当前条目\n\n- [记录丙](./record-c.md)：**Review Gate**：结论见该记录 §2。\n',
            'docs/design/governance/record-c.md': '# 记录丙\n\n## 1. 范围\n\n## 2. 结论\n',
        })
        const { issues } = collectReviewGatePointerIssues(root, noBound)
        expect(issues).toHaveLength(1)
        expect(issues[0].message).toContain('无以 Review Gate 命名')
    })

    it('判别力对照：「用户裁定结论见 §N」语义不纳入 RG 归属面', () => {
        const root = createFixture({
            [INDEX_FILE]:
                '# 治理索引\n\n## 当前条目\n\n'
                + '- [记录丁](./record-d.md)：**Review Gate**：R1 `Reject` → R2 `Pass`（4 项全闭合；2 条 follow-up 同批采纳）；登记批次 R1 `standard` 结论见该记录 §8。\n',
            'docs/design/governance/record-d.md': '# 记录丁\n\n## 7. Review Gate\n\n- 结论：Pass\n\n## 8. 决策结果与登记结果\n\n- 说明\n',
        })
        const { issues, pointers, adjacent } = collectReviewGatePointerIssues(root, noBound)
        expect(issues).toEqual([])
        expect(pointers).toBe(1)
        expect(adjacent).toBe(0)
    })

    it('指针指向尚未回填的占位节且条目未标「同批回填」时判失败（负向对照）', () => {
        const root = createFixture({
            [INDEX_FILE]: '# 治理索引\n\n## 当前条目\n\n- [记录戊](./record-e.md)：**Review Gate**：结论见该记录 §7。\n',
            'docs/design/governance/record-e.md': '# 记录戊\n\n## 7. Review Gate\n\n> 待 Review Gate 执行后同批回填。\n',
        })
        const { issues } = collectReviewGatePointerIssues(root, noBound)
        expect(issues).toHaveLength(1)
        expect(issues[0].type).toBe('rg-pointer-target-pending')
    })

    it('条目标注「同批回填」时允许指针暂指占位节（判别力对照）', () => {
        const root = createFixture({
            [INDEX_FILE]: '# 治理索引\n\n## 当前条目\n\n- [记录戊](./record-e.md)：**Review Gate**：结论见该记录 §7（同批回填）。\n',
            'docs/design/governance/record-e.md': '# 记录戊\n\n## 7. Review Gate\n\n> 待 Review Gate 执行后同批回填。\n',
        })
        expect(collectReviewGatePointerIssues(root, noBound).issues).toEqual([])
    })

    it('受检面低于下界时判失败（覆盖面 / 归属面各一例）', () => {
        const root = createFixture({
            [INDEX_FILE]: '# 治理索引\n\n## 当前条目\n\n- [记录甲](./record-a.md)：**Review Gate**：结论见该记录 §7。\n',
            'docs/design/governance/record-a.md': '# 记录甲\n\n## 7. Review Gate\n\n- 结论：Pass\n',
        })
        const surface = collectReviewGatePointerIssues(root, { lowerBound: 5, adjacentLowerBound: 0 })
        expect(surface.pointers).toBe(1)
        expect(surface.issues.map((issue) => issue.type)).toEqual(['rg-pointer-surface-below-bound'])
        const adjacentBound = collectReviewGatePointerIssues(root, { lowerBound: 0, adjacentLowerBound: 3 })
        expect(adjacentBound.adjacent).toBe(1)
        expect(adjacentBound.issues.map((issue) => issue.type)).toEqual(['rg-pointer-adjacent-below-bound'])
    })
})

describe('仓库不变量', () => {
    it('受检范围未被静默收窄', () => {
        const records = collectRecordFiles(PROJECT_ROOT)
        expect(records.length).toBeGreaterThanOrEqual(50)
        expect(records).not.toContain(INDEX_FILE)
        expect(records).toContain(`docs/design/governance/experience-archive.md`)

        const { indexExists, entries } = collectIndexEntries(PROJECT_ROOT)
        expect(indexExists).toBe(true)
        expect(entries.length).toBeGreaterThanOrEqual(50)

        const markdownFiles = collectMarkdownFiles(PROJECT_ROOT)
        expect(markdownFiles.length).toBeGreaterThanOrEqual(200)
        expect(markdownFiles).toContain(INDEX_FILE)
        expect(markdownFiles).toContain('docs/plan/todo.md')
    })

    it('当前仓库治理索引与历史规划指针零问题', () => {
        const { indexIssues, pointerIssues, rgPointerIssues, rgPointers, rgPointerAdjacent } = runGovernanceRecordsCheck(PROJECT_ROOT)
        expect(indexIssues).toEqual([])
        expect(pointerIssues).toEqual([])
        expect(rgPointerIssues).toEqual([])
        expect(rgPointers).toBeGreaterThanOrEqual(REVIEW_GATE_POINTER_LOWER_BOUND)
        expect(rgPointerAdjacent).toBeGreaterThanOrEqual(REVIEW_GATE_ADJACENT_LOWER_BOUND)
    })
})

describe('collectCandidateRangeIssues', () => {
    it('索引候选区间与记录 C 表最大编号不一致时报错', () => {
        const root = mkdtempSync(join(tmpdir(), 'governance-records-'))
        mkdirSync(join(root, 'docs/design/governance'), { recursive: true })
        writeFileSync(join(root, 'docs/design/governance/index.md'), '- [2026-01-01-x.md](./2026-01-01-x.md)：候选 C1 ~ C2\n')
        writeFileSync(join(root, 'docs/design/governance/2026-01-01-x.md'), '## 2. 候选\n\n| C1 | a | 1 | 1 | 延后 |\n| C2 | b | 1 | 1 | 延后 |\n| C3 | c | 1 | 1 | 延后 |\n')
        const issues = collectCandidateRangeIssues(root)
        rmSync(root, { recursive: true, force: true })
        expect(issues).toHaveLength(1)
        expect(issues[0].type).toBe('candidate-range-mismatch')
        expect(issues[0].message).toContain('C1 ~ C2')
        expect(issues[0].message).toContain('C1 ~ C3')
    })

    it('区间一致时无问题', () => {
        const root = mkdtempSync(join(tmpdir(), 'governance-records-'))
        mkdirSync(join(root, 'docs/design/governance'), { recursive: true })
        writeFileSync(join(root, 'docs/design/governance/index.md'), '- [2026-01-01-x.md](./2026-01-01-x.md)：候选 C1 ~ C3\n')
        writeFileSync(join(root, 'docs/design/governance/2026-01-01-x.md'), '| C1 | a | 1 | 1 | 延后 |\n| C3 | c | 1 | 1 | 延后 |\n')
        const issues = collectCandidateRangeIssues(root)
        rmSync(root, { recursive: true, force: true })
        expect(issues).toEqual([])
    })
})
