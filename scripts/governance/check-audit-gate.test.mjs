import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import {
    applyRevisionCheck,
    daysBetween,
    evaluateAuditState,
    formatReport,
    isRevisionAncestor,
    lastReleaseDateFromGit,
    readAuditState,
    todayInShanghai,
    validateAuditRecordEntry,
} from './check-audit-gate.mjs'

const tempDirs = []
const SCRIPT_PATH = join(process.cwd(), 'scripts/governance/check-audit-gate.mjs')

afterAll(() => {
    for (const dir of tempDirs) {
        rmSync(dir, { recursive: true, force: true })
    }
})

/**
 * 构造最小审计状态夹具。
 *
 * @param {Record<string, unknown>} overrides 覆盖字段
 * @returns {{ root: string, state: Record<string, any> }} 夹具根与状态
 */
function createFixture(overrides = {}) {
    const root = mkdtempSync(join(tmpdir(), 'check-audit-gate-'))
    tempDirs.push(root)
    const record = 'docs/design/governance/2026-12-10-audit.md'
    mkdirSync(join(root, dirname(record)), { recursive: true })
    writeFileSync(join(root, record), '# audit\n')
    const state = {
        schemaVersion: 1,
        tier: 'important',
        externalExposure: 'public-web',
        uiCadenceDays: 7,
        confirmedBy: 'owner',
        confirmedAt: '2026-12-05',
        evidencePath: 'docs/design/governance/',
        lastReleaseUiAudit: {
            date: '2026-12-10',
            depth: 'standard',
            result: 'pass',
            record,
            revision: 'abc123',
        },
        lastUiAudit: {
            date: '2026-12-10',
            depth: 'standard',
            result: 'pass',
            record,
            revision: 'abc123',
        },
        lastSecurityAudit: {
            date: '2026-12-10',
            depth: 'deep',
            result: 'pass',
            record,
            revision: 'abc123',
        },
        findings: {
            blockers: [],
            warnings: [],
        },
        ...overrides,
    }
    return { root, state }
}

describe('check-audit-gate 判定', () => {
    it('发布阻断项全部 verified 且审计新鲜时通过', () => {
        const { root, state } = createFixture({
            findings: {
                blockers: [{ id: 'UI-B01', status: 'verified', releaseBlocking: true }],
                warnings: [{ id: 'UI-W01', status: 'open', releaseBlocking: false }],
            },
        })
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-05',
        })
        expect(result.ok).toBe(true)
        expect(result.errors).toEqual([])
    })

    it('lastUiAudit / lastSecurityAudit 结构一致时通过', () => {
        const { root, state } = createFixture()
        const result = evaluateAuditState(state, { root, today: '2026-12-12', lastReleaseDate: '2026-12-05' })
        expect(result.errors).toEqual([])
        expect(result.ok).toBe(true)
    })

    it('缺少 lastUiAudit 时失败', () => {
        const { root, state } = createFixture()
        delete state.lastUiAudit
        const result = evaluateAuditState(state, { root, today: '2026-12-12' })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('lastUiAudit'))).toBe(true)
    })

    it('lastUiAudit.record 指向不存在的文件时失败', () => {
        const { root, state } = createFixture()
        state.lastUiAudit.record = 'docs/design/governance/2026-12-10-missing.md'
        const result = evaluateAuditState(state, { root, today: '2026-12-12' })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('lastUiAudit.record 不存在'))).toBe(true)
    })

    it('记录文件名日期与 date 不一致时失败', () => {
        const { root, state } = createFixture()
        state.lastUiAudit.date = '2026-12-09'
        const result = evaluateAuditState(state, { root, today: '2026-12-12' })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('文件名日期与 date 不一致'))).toBe(true)
    })

    it('lastSecurityAudit.result 非法时给出提示', () => {
        const { root, state } = createFixture()
        state.lastSecurityAudit.result = 'partial'
        const result = evaluateAuditState(state, { root, today: '2026-12-12' })
        expect(result.ok).toBe(true)
        expect(result.warnings.some((warning) => warning.includes('lastSecurityAudit.result'))).toBe(true)
    })

    it('lastSecurityAudit.date 晚于今天时给出提示', () => {
        const { root, state } = createFixture()
        state.lastSecurityAudit.date = '2026-12-20'
        state.lastSecurityAudit.record = 'docs/design/governance/2026-12-20-audit.md'
        const result = evaluateAuditState(state, { root, today: '2026-12-12' })
        expect(result.ok).toBe(true)
        expect(result.warnings.some((warning) => warning.includes('晚于今天'))).toBe(true)
    })

    it('lastSecurityAudit 结构问题只作提示，不阻断发布', () => {
        const { root, state } = createFixture()
        state.lastSecurityAudit.depth = 'manual'
        state.lastSecurityAudit.record = 'docs/design/governance/missing.md'
        const result = evaluateAuditState(state, { root, today: '2026-12-12' })
        expect(result.ok).toBe(true)
        expect(result.errors).toEqual([])
        expect(result.warnings.some((warning) => warning.includes('lastSecurityAudit.depth'))).toBe(true)
        expect(result.warnings.some((warning) => warning.includes('lastSecurityAudit.record 不存在'))).toBe(true)
    })

    it('lastSecurityAudit 缺 depth 不算错（安全审计不分档）', () => {
        const { root, state } = createFixture()
        delete state.lastSecurityAudit.depth
        const result = evaluateAuditState(state, { root, today: '2026-12-12' })
        expect(result.errors).toEqual([])
        expect(result.warnings).toEqual([])
    })

    it('lastUiAudit.result 取项目既有取值 reject 时不报结构错误', () => {
        const { root, state } = createFixture()
        state.lastUiAudit.result = 'reject'
        const result = evaluateAuditState(state, { root, today: '2026-12-12' })
        expect(result.ok).toBe(true)
        expect(result.errors).toEqual([])
    })

    it('存在未 verified 的发布阻断项时失败', () => {
        const { root, state } = createFixture({
            findings: {
                blockers: [{ id: 'UI-B01', status: 'open', releaseBlocking: true }],
                warnings: [{ id: 'UI-W03', status: 'fixed', releaseBlocking: true }],
            },
        })
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-05',
        })
        expect(result.ok).toBe(false)
        expect(result.unresolved).toEqual(['UI-B01', 'UI-W03'])
        expect(result.errors.some((error) => error.includes('UI-B01'))).toBe(true)
        expect(result.errors.some((error) => error.includes('UI-W03'))).toBe(true)
    })

    it('发版前 UI 审计结论非 Pass 时失败', () => {
        const { root, state } = createFixture()
        state.lastReleaseUiAudit.result = 'reject'
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-05',
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('result'))).toBe(true)
    })

    it('发版前 UI 审计深度低于 standard 时失败', () => {
        const { root, state } = createFixture()
        state.lastReleaseUiAudit.depth = 'quick'
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-05',
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('depth'))).toBe(true)
    })

    it('UI 审计逾期时失败', () => {
        const { root, state } = createFixture()
        state.lastReleaseUiAudit.date = '2026-12-01'
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-10',
            lastReleaseDate: null,
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('逾期'))).toBe(true)
    })

    it('审计早于最近一次发布时失败', () => {
        const { root, state } = createFixture()
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-11',
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('早于最近发布'))).toBe(true)
    })

    it('tier 或 externalExposure 不符时失败', () => {
        const { root, state } = createFixture({ tier: 'normal', externalExposure: 'none' })
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-05',
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('tier'))).toBe(true)
        expect(result.errors.some((error) => error.includes('externalExposure'))).toBe(true)
    })

    it('缺少用户确认或证据路径时失败', () => {
        const { root, state } = createFixture({
            confirmedBy: '',
            confirmedAt: 'bad',
            evidencePath: 'missing/',
        })
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-05',
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('confirmedBy'))).toBe(true)
        expect(result.errors.some((error) => error.includes('confirmedAt'))).toBe(true)
        expect(result.errors.some((error) => error.includes('evidencePath'))).toBe(true)
    })

    it('findings 结构非法时失败', () => {
        const { root, state } = createFixture({ findings: { blockers: 'bad', warnings: [] } })
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-05',
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('findings 必须包含'))).toBe(true)
    })

    it('uiCadenceDays 不得在状态文件中放宽', () => {
        const { root, state } = createFixture({ uiCadenceDays: 365 })
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-05',
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('uiCadenceDays'))).toBe(true)
    })

    it('缺少被测 revision 时失败', () => {
        const { root, state } = createFixture()
        delete state.lastReleaseUiAudit.revision
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-05',
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('revision'))).toBe(true)
    })

    it('拒绝被 Date 归一化的非法日期', () => {
        expect(daysBetween('2026-02-31', '2026-03-01')).toBeNull()
        const { root, state } = createFixture()
        state.lastReleaseUiAudit.date = '2026-02-31'
        const result = evaluateAuditState(state, {
            root,
            today: '2026-03-01',
            lastReleaseDate: '2026-02-01',
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('date 非法'))).toBe(true)
    })

    it('审计记录文件不存在时失败', () => {
        const { root, state } = createFixture()
        state.lastReleaseUiAudit.record = 'docs/design/governance/missing.md'
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-05',
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('record 不存在'))).toBe(true)
    })

    it('缺少审计记录路径时失败', () => {
        const { root, state } = createFixture()
        delete state.lastReleaseUiAudit.record
        const result = evaluateAuditState(state, {
            root,
            today: '2026-12-12',
            lastReleaseDate: '2026-12-05',
        })
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('缺少 lastReleaseUiAudit.record'))).toBe(true)
    })
})

describe('check-audit-gate 工具函数', () => {
    it('daysBetween 按整天计算', () => {
        expect(daysBetween('2026-12-05', '2026-12-12')).toBe(7)
        expect(daysBetween('2026-12-12', '2026-12-05')).toBe(-7)
        expect(daysBetween('bad', '2026-12-12')).toBeNull()
    })

    it('todayInShanghai 返回 YYYY-MM-DD', () => {
        expect(todayInShanghai(new Date('2026-12-05T16:30:00Z'))).toBe('2026-12-06')
    })

    it('readAuditState 对缺失与非法 JSON 抛错', () => {
        const emptyRoot = mkdtempSync(join(tmpdir(), 'check-audit-gate-empty-'))
        tempDirs.push(emptyRoot)
        expect(() => readAuditState(emptyRoot)).toThrow('缺少审计状态文件')

        const { root } = createFixture()
        const statePath = join(root, 'docs/design/governance/audit-state.json')
        writeFileSync(statePath, '{ bad json')
        expect(() => readAuditState(root)).toThrow('解析失败')
    })

    it('无 tag 时 lastReleaseDateFromGit 返回 null', () => {
        const emptyRoot = mkdtempSync(join(tmpdir(), 'check-audit-gate-git-'))
        tempDirs.push(emptyRoot)
        expect(lastReleaseDateFromGit(emptyRoot)).toBeNull()
    })

    it('非 git 仓库不判定 revision 祖先', () => {
        const emptyRoot = mkdtempSync(join(tmpdir(), 'check-audit-gate-rev-'))
        tempDirs.push(emptyRoot)
        expect(isRevisionAncestor('abc123', emptyRoot)).toBeNull()
    })

    it('HEAD 是祖先，未知 revision 不是祖先', () => {
        expect(isRevisionAncestor('HEAD', process.cwd())).toBe(true)
        expect(isRevisionAncestor('0000000', process.cwd())).toBe(false)
    })

    it('revision 非祖先时追加错误', () => {
        const result = {
            ok: true,
            errors: [],
            lastReleaseUiAudit: { revision: '0000000' },
            unresolved: [],
            today: '2026-12-05',
        }
        applyRevisionCheck(result, process.cwd())
        expect(result.ok).toBe(false)
        expect(result.errors.some((error) => error.includes('revision 不是 HEAD 的祖先'))).toBe(true)
    })
})

describe('check-audit-gate 报告', () => {
    it('通过时把安全审计结构提示附在报告尾部', () => {
        const report = formatReport({
            ok: true,
            errors: [],
            warnings: ['lastSecurityAudit.record 不存在：x.md'],
            lastReleaseUiAudit: { date: '2026-12-06' },
        })
        expect(report).toContain('通过')
        expect(report).toContain('提示（不阻断发布）')
        expect(report).toContain('lastSecurityAudit.record 不存在')
    })

    it('未通过时同时列出错误与提示', () => {
        const report = formatReport({
            ok: false,
            errors: ['findings 必须包含 blockers / warnings 数组'],
            warnings: ['lastSecurityAudit.date 非法：x'],
            lastReleaseUiAudit: null,
        })
        expect(report).toContain('未通过')
        expect(report).toContain('findings 必须包含')
        expect(report).toContain('lastSecurityAudit.date 非法')
    })
})

describe('check-audit-gate CLI', () => {
    it('通过时 exit 0 并输出通过信息', () => {
        const { root } = createFixture()
        writeFileSync(
            join(root, 'docs/design/governance/audit-state.json'),
            JSON.stringify({
                schemaVersion: 1,
                tier: 'important',
                externalExposure: 'public-web',
                uiCadenceDays: 7,
                confirmedBy: 'owner',
                confirmedAt: '2026-12-05',
                evidencePath: 'docs/design/governance/',
                lastReleaseUiAudit: {
                    date: '2026-12-10',
                    depth: 'standard',
                    result: 'pass',
                    record: 'docs/design/governance/2026-12-10-audit.md',
                    revision: 'abc123',
                },
                lastUiAudit: {
                    date: '2026-12-10',
                    depth: 'standard',
                    result: 'pass',
                    record: 'docs/design/governance/2026-12-10-audit.md',
                    revision: 'abc123',
                },
                lastSecurityAudit: {
                    date: '2026-12-10',
                    depth: 'deep',
                    result: 'pass',
                    record: 'docs/design/governance/2026-12-10-audit.md',
                    revision: 'abc123',
                },
                findings: { blockers: [], warnings: [] },
            }),
        )
        const result = spawnSync(process.execPath, [
            SCRIPT_PATH,
            `--root=${root}`,
            '--today=2026-12-12',
            '--last-release=2026-12-05',
        ], { encoding: 'utf8' })
        expect(result.status).toBe(0)
        expect(result.stdout).toContain('通过')
    })

    it('失败时 exit 1 并列出原因', () => {
        const { root } = createFixture()
        writeFileSync(
            join(root, 'docs/design/governance/audit-state.json'),
            JSON.stringify({
                schemaVersion: 1,
                tier: 'important',
                externalExposure: 'public-web',
                uiCadenceDays: 7,
                confirmedBy: 'owner',
                confirmedAt: '2026-12-05',
                evidencePath: 'docs/design/governance/',
                lastReleaseUiAudit: {
                    date: '2026-12-10',
                    depth: 'standard',
                    result: 'reject',
                    record: 'docs/design/governance/2026-12-10-audit.md',
                    revision: 'abc123',
                },
                lastUiAudit: {
                    date: '2026-12-10',
                    depth: 'standard',
                    result: 'pass',
                    record: 'docs/design/governance/2026-12-10-audit.md',
                    revision: 'abc123',
                },
                lastSecurityAudit: {
                    date: '2026-12-10',
                    depth: 'deep',
                    result: 'pass',
                    record: 'docs/design/governance/2026-12-10-audit.md',
                    revision: 'abc123',
                },
                findings: { blockers: [{ id: 'UI-B01', status: 'open', releaseBlocking: true }], warnings: [] },
            }),
        )
        const result = spawnSync(process.execPath, [
            SCRIPT_PATH,
            `--root=${root}`,
            '--today=2026-12-12',
            '--last-release=2026-12-05',
        ], { encoding: 'utf8' })
        expect(result.status).toBe(1)
        expect(result.stdout).toContain('UI-B01')
        expect(result.stdout).toContain('reject')
        expect(existsSync(join(root, 'docs/design/governance/audit-state.json'))).toBe(true)
    })

    it('非法日期参数 exit 2', () => {
        const { root } = createFixture()
        const result = spawnSync(process.execPath, [
            SCRIPT_PATH,
            `--root=${root}`,
            '--today=2026-02-31',
            '--last-release=2026-12-05',
        ], { encoding: 'utf8' })
        expect(result.status).toBe(2)
        expect(result.stderr).toContain('Invalid --today')
    })
})
