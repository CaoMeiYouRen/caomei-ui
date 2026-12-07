#!/usr/bin/env node

/**
 * check-audit-gate：发布前审计证据门禁。
 *
 * 依据：[审计规范](../../docs/standards/audit.md) 与 [AGENTS.md](../../AGENTS.md) §7.1：
 * 发布阻断项必须 `verified`；发版前至少一次 `standard` / `deep` UI 审计且结论为 `Pass`；
 * 审计须发生在最近一次发布之后，且不超过 `uiCadenceDays`（默认 7 天）。
 *
 * 数据源：`docs/design/governance/audit-state.json`（机读状态，由周审计 / 月审计 / 发版前审计任务维护）。
 *
 * 接入点：
 * - `.github/workflows/release.yml` 在安全告警门禁之后执行；
 * - `scripts/release/manual-release.mjs` 的 `preflight` 与 `publish` 执行。
 *
 * 用法：
 *   pnpm check:audit-gate
 *   pnpm check:audit-gate --today=2026-12-05 --last-release=2026-12-05
 *   pnpm check:audit-gate --json
 *
 * 退出码：0 通过；1 门禁未通过；2 配置 / 文件错误。
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution, parseCliOptions } from '../shared/cli.mjs'

export const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const AUDIT_STATE_PATH = 'docs/design/governance/audit-state.json'
export const REQUIRED_TIER = 'important'
export const REQUIRED_EXPOSURE = 'public-web'
export const DEFAULT_UI_CADENCE_DAYS = 7
export const RELEASE_AUDIT_DEPTHS = ['standard', 'deep']
export const AUDIT_DEPTHS = ['quick', 'standard', 'deep']
export const AUDIT_RESULTS = ['pass', 'reject']
export const PASS_RESULT = 'pass'
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/u

/**
 * 取 Asia/Shanghai 的日期字符串（避免 UTC 与本地日期在凌晨错位）。
 *
 * @param {Date} now 当前时间
 * @returns {string} `YYYY-MM-DD`
 */
export function todayInShanghai(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Shanghai',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(now)
    const value = (type) => parts.find((part) => part.type === type)?.value ?? ''
    return `${value('year')}-${value('month')}-${value('day')}`
}

/**
 * 解析 `YYYY-MM-DD` 为 UTC 零点；非法值返回 null。
 *
 * @param {unknown} value 待解析值
 * @returns {Date | null}
 */
export function parseDate(value) {
    if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
        return null
    }
    const date = new Date(`${value}T00:00:00Z`)
    if (Number.isNaN(date.getTime())) {
        return null
    }
    // 拒绝 Date 自动归一化的非法日期（如 2026-02-31 → 2026-03-03）。
    return date.toISOString().slice(0, 10) === value ? date : null
}

/**
 * 计算两个日期字符串之间的整天数（`to - from`）。
 *
 * @param {string} from 起始日期
 * @param {string} to 结束日期
 * @returns {number | null} 天数；非法日期返回 null
 */
export function daysBetween(from, to) {
    const start = parseDate(from)
    const end = parseDate(to)
    if (!start || !end) {
        return null
    }
    return Math.floor((end.getTime() - start.getTime()) / 86_400_000)
}

/**
 * 读取并解析审计状态文件。
 *
 * @param {string} [root] 仓库根
 * @returns {Record<string, unknown>} 状态对象
 */
export function readAuditState(root = REPO_ROOT) {
    const file = join(root, AUDIT_STATE_PATH)
    if (!existsSync(file)) {
        throw new Error(`缺少审计状态文件：${AUDIT_STATE_PATH}`)
    }
    let data
    try {
        data = JSON.parse(readFileSync(file, 'utf8'))
    } catch (error) {
        throw new Error(`审计状态文件解析失败：${error instanceof Error ? error.message : String(error)}`)
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('审计状态文件必须是对象')
    }
    return data
}

/**
 * 收集所有 `releaseBlocking: true` 的 findings。
 *
 * @param {Record<string, any>} state 审计状态
 * @returns {Array<Record<string, any>>} 发布阻断项
 */
export function collectReleaseBlockingFindings(state) {
    const groups = [state?.findings?.blockers, state?.findings?.warnings]
    return groups
        .flatMap((items) => (Array.isArray(items) ? items : []))
        .filter((item) => item?.releaseBlocking === true)
}


/**
 * 校验单条审计记录（`lastUiAudit` / `lastSecurityAudit`）的结构一致性。
 *
 * 只校验字段存在、类型、日期格式、日期不晚于今天、记录文件存在，以及记录文件名
 * 的日期前缀与 `date` 一致；**不对结论强弱作判定**（口径见 `docs/standards/audit.md` §5）。
 * `requireDepth: false` 用于安全审计——安全基线明确 `security-guardian` 不分档，
 * 故缺失 `depth` 不算错（若显式声明则仍须是已知取值）。
 *
 * @param {string} label 字段名（用于错误信息）
 * @param {unknown} entry 审计记录
 * @param {{ root?: string, today: string, requireDepth?: boolean }} options 校验参数
 * @returns {string[]} 错误列表
 */
export function validateAuditRecordEntry(label, entry, options = {}) {
    const root = options.root ?? REPO_ROOT
    const today = options.today
    const requireDepth = options.requireDepth ?? true
    const errors = []
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        return [`缺少 ${label}（最近一次审计记录）`]
    }
    const auditDate = entry.date
    if (!parseDate(auditDate)) {
        errors.push(`${label}.date 非法：${String(auditDate ?? '未声明')}（期望 YYYY-MM-DD）`)
    } else if (today && parseDate(today) && auditDate > today) {
        errors.push(`${label}.date 晚于今天（${auditDate} > ${today}）`)
    }
    if (requireDepth ? !AUDIT_DEPTHS.includes(entry.depth) : (entry.depth !== undefined && !AUDIT_DEPTHS.includes(entry.depth))) {
        errors.push(`${label}.depth 必须为 ${AUDIT_DEPTHS.join(' / ')}（当前：${String(entry.depth ?? '未声明')}）`)
    }
    if (!AUDIT_RESULTS.includes(entry.result)) {
        errors.push(`${label}.result 必须为 ${AUDIT_RESULTS.join(' / ')}（当前：${String(entry.result ?? '未声明')}）`)
    }
    if (!entry.record || typeof entry.record !== 'string') {
        errors.push(`缺少 ${label}.record（审计记录路径）`)
    } else if (!existsSync(join(root, entry.record))) {
        errors.push(`${label}.record 不存在：${entry.record}`)
    } else if (parseDate(auditDate)) {
        const base = entry.record.split('/').pop() ?? ''
        if (!base.startsWith(`${auditDate}-`)) {
            errors.push(`${label}.record 文件名日期与 date 不一致：${entry.record}（期望以 ${auditDate}- 开头）`)
        }
    }
    if (entry.revision !== undefined && String(entry.revision).trim() === '') {
        errors.push(`${label}.revision 不得为空字符串`)
    }
    return errors
}

/**
 * 对审计状态做发布门禁判定。
 *
 * @param {Record<string, any>} state 审计状态
 * @param {{ root?: string, today?: string, lastReleaseDate?: string | null }} [options] 判定参数
 * @returns {{ ok: boolean, errors: string[], warnings: string[], unresolved: string[], lastReleaseUiAudit: Record<string, any> | null, today: string }} 判定结果
 */
export function evaluateAuditState(state, options = {}) {
    const root = options.root ?? REPO_ROOT
    const today = options.today ?? todayInShanghai()
    const lastReleaseDate = options.lastReleaseDate ?? null
    const errors = []
    const warnings = []

    if (state?.tier !== REQUIRED_TIER) {
        errors.push(`tier 必须为 ${REQUIRED_TIER}（当前：${String(state?.tier ?? '未声明')}）`)
    }
    if (state?.externalExposure !== REQUIRED_EXPOSURE) {
        errors.push(`externalExposure 必须为 ${REQUIRED_EXPOSURE}（当前：${String(state?.externalExposure ?? '未声明')}）`)
    }
    if (state?.confirmedBy !== 'owner') {
        errors.push(`confirmedBy 必须为 owner（当前：${String(state?.confirmedBy ?? '未声明')}）`)
    }
    if (!parseDate(state?.confirmedAt)) {
        errors.push(`confirmedAt 非法：${String(state?.confirmedAt ?? '未声明')}（期望 YYYY-MM-DD）`)
    }
    if (!state?.evidencePath || !existsSync(join(root, state.evidencePath))) {
        errors.push(`evidencePath 不存在：${String(state?.evidencePath ?? '未声明')}`)
    }
    if (state?.uiCadenceDays !== undefined && state.uiCadenceDays !== DEFAULT_UI_CADENCE_DAYS) {
        errors.push(`uiCadenceDays 必须为 ${DEFAULT_UI_CADENCE_DAYS}，不得在状态文件中放宽`)
    }

    const findings = state?.findings
    const hasValidFindings = findings
        && typeof findings === 'object'
        && Array.isArray(findings.blockers)
        && Array.isArray(findings.warnings)
    if (!hasValidFindings) {
        errors.push('findings 必须包含 blockers / warnings 数组')
    }
    const blocking = hasValidFindings ? collectReleaseBlockingFindings(state) : []
    const unresolved = blocking.filter((item) => item?.status !== 'verified')
    for (const item of unresolved) {
        errors.push(`发布阻断项 ${String(item?.id ?? '(unknown)')} 状态为 ${String(item?.status ?? '未声明')}，须为 verified`)
    }

    errors.push(...validateAuditRecordEntry('lastUiAudit', state?.lastUiAudit, { root, today }))
    // 安全审计只做结构提示：`lastSecurityAudit` 不参与 release 门禁（见 docs/standards/audit.md §6），
    // 由安全告警门禁（`pnpm check:security-alerts`）独立阻断 critical / high。
    warnings.push(...validateAuditRecordEntry('lastSecurityAudit', state?.lastSecurityAudit, {
        root,
        today,
        requireDepth: false,
    }))

    const lastReleaseAudit = state?.lastReleaseUiAudit
    if (!lastReleaseAudit || typeof lastReleaseAudit !== 'object') {
        errors.push('缺少 lastReleaseUiAudit（发版前 UI 审计）')
    } else {
        const auditDate = lastReleaseAudit.date
        if (!parseDate(auditDate)) {
            errors.push(`lastReleaseUiAudit.date 非法：${String(auditDate ?? '未声明')}（期望 YYYY-MM-DD）`)
        }
        if (!RELEASE_AUDIT_DEPTHS.includes(lastReleaseAudit.depth)) {
            errors.push(`lastReleaseUiAudit.depth 必须为 ${RELEASE_AUDIT_DEPTHS.join(' / ')}（当前：${String(lastReleaseAudit.depth ?? '未声明')}）`)
        }
        if (lastReleaseAudit.result !== PASS_RESULT) {
            errors.push(`lastReleaseUiAudit.result 必须为 ${PASS_RESULT}（当前：${String(lastReleaseAudit.result ?? '未声明')}）`)
        }
        if (!lastReleaseAudit.record) {
            errors.push('缺少 lastReleaseUiAudit.record（审计记录路径）')
        } else if (!existsSync(join(root, lastReleaseAudit.record))) {
            errors.push(`lastReleaseUiAudit.record 不存在：${lastReleaseAudit.record}`)
        }
        if (!lastReleaseAudit.revision) {
            errors.push('缺少 lastReleaseUiAudit.revision（被测 revision）')
        }
        const age = daysBetween(auditDate, today)
        const cadenceDays = DEFAULT_UI_CADENCE_DAYS
        if (age === null) {
            errors.push('无法计算 lastReleaseUiAudit 距今时间')
        } else if (age < 0) {
            errors.push(`lastReleaseUiAudit.date 晚于今天（${auditDate} > ${today}）`)
        } else if (age > cadenceDays) {
            errors.push(`UI 审计逾期：最近一次发版前 UI 审计为 ${auditDate}，距今 ${age} 天，超过 ${cadenceDays} 天`)
        }
        if (lastReleaseDate && parseDate(auditDate) && auditDate < lastReleaseDate) {
            errors.push(`最近一次发版前 UI 审计（${auditDate}）早于最近发布（${lastReleaseDate}）`)
        }
    }

    return {
        ok: errors.length === 0,
        errors,
        warnings,
        unresolved: unresolved.map((item) => String(item?.id ?? '(unknown)')),
        lastReleaseUiAudit: lastReleaseAudit ?? null,
        today,
    }
}

/**
 * 从 git tag 读取最近一次发布的提交日期。
 *
 * @param {string} [root] 仓库根
 * @returns {string | null} `YYYY-MM-DD`；无 tag 或读取失败返回 null
 */
export function lastReleaseDateFromGit(root = REPO_ROOT) {
    const options = { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    try {
        const tags = execFileSync('git', ['tag', '--list', 'v[0-9]*'], options).trim()
        if (!tags) {
            return null
        }
        const latest = execFileSync('git', [
            'for-each-ref',
            '--sort=-creatordate',
            '--count=1',
            '--format=%(refname:short)',
            'refs/tags/v[0-9]*',
        ], options).trim()
        if (!latest) {
            return null
        }
        const date = execFileSync('git', ['log', '-1', '--format=%cs', latest], options).trim()
        return DATE_PATTERN.test(date) ? date : null
    } catch (error) {
        // 非 git 仓库（如单元测试夹具）按“无 tag”处理；其余读取失败 fail-closed。
        if (/not a git repository/i.test(String(error?.stderr ?? error?.message ?? ''))) {
            return null
        }
        throw error
    }
}

/**
 * 判断 revision 是否是 HEAD 的祖先。
 *
 * 非 git 仓库返回 null（单元测试夹具 / 非仓库环境），由调用方决定是否跳过；
 * 未知 revision 或非祖先返回 false（fail-closed）。
 *
 * @param {unknown} revision 被测 revision
 * @param {string} [root] 仓库根
 * @returns {boolean | null} 是否祖先；无法判定返回 null
 */
export function isRevisionAncestor(revision, root = REPO_ROOT) {
    if (typeof revision !== 'string' || revision.trim() === '') {
        return null
    }
    const workTree = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], { cwd: root, encoding: 'utf8' })
    if (workTree.status !== 0 || workTree.stdout.trim() !== 'true') {
        return null
    }
    const result = spawnSync('git', ['merge-base', '--is-ancestor', revision, 'HEAD'], { cwd: root })
    return result.status === 0
}

/**
 * 把 revision 祖先校验追加到判定结果。
 *
 * @param {{ ok: boolean, errors: string[], warnings?: string[], lastReleaseUiAudit: Record<string, any> | null }} result 判定结果
 * @param {string} [root] 仓库根
 * @returns {{ ok: boolean, errors: string[], lastReleaseUiAudit: Record<string, any> | null }} 更新后的结果
 */
export function applyRevisionCheck(result, root = REPO_ROOT) {
    const revision = result.lastReleaseUiAudit?.revision
    if (isRevisionAncestor(revision, root) === false) {
        result.ok = false
        result.errors.push(`lastReleaseUiAudit.revision 不是 HEAD 的祖先：${String(revision)}`)
    }
    return result
}

/**
 * 发布前断言审计门禁；失败时抛错，供手动发布流复用。
 *
 * @param {{ root?: string, today?: string, lastReleaseDate?: string | null }} [options] 判定参数
 * @returns {Promise<{ ok: boolean, errors: string[], unresolved: string[], lastReleaseUiAudit: Record<string, any> | null, today: string }>} 判定结果
 */
export async function assertAuditGate(options = {}) {
    if (options.today !== undefined && !parseDate(options.today)) {
        throw new Error(`Invalid --today：${String(options.today)}（期望合法 YYYY-MM-DD）`)
    }
    if (options.lastReleaseDate !== undefined && options.lastReleaseDate !== null && !parseDate(options.lastReleaseDate)) {
        throw new Error(`Invalid --last-release：${String(options.lastReleaseDate)}（期望合法 YYYY-MM-DD）`)
    }
    const root = options.root ?? REPO_ROOT
    const state = readAuditState(root)
    const result = applyRevisionCheck(evaluateAuditState(state, {
        root,
        today: options.today ?? todayInShanghai(),
        lastReleaseDate: options.lastReleaseDate ?? lastReleaseDateFromGit(root),
    }), root)
    if (!result.ok) {
        throw new Error(`审计门禁未通过：\n${result.errors.map((error) => `- ${error}`).join('\n')}`)
    }
    return result
}

/**
 * 格式化人类可读报告。
 *
 * @param {{ ok: boolean, errors: string[], warnings?: string[], lastReleaseUiAudit: Record<string, any> | null }} result 判定结果
 * @returns {string}
 */
export function formatReport(result) {
    const notes = Array.isArray(result.warnings) && result.warnings.length > 0
        ? ['', '[check-audit-gate] 提示（不阻断发布）：', ...result.warnings.map((warning) => `  - ${warning}`)]
        : []
    if (result.ok) {
        const date = result.lastReleaseUiAudit?.date ?? '（未记录）'
        return [`[check-audit-gate] 通过：最近发版前 UI 审计 ${date}；发布阻断项 0。`, ...notes].join('\n')
    }
    return [
        '[check-audit-gate] 未通过：',
        ...result.errors.map((error) => `  - ${error}`),
        ...notes,
    ].join('\n')
}

/**
 * CLI 入口。
 *
 * @param {string[]} [argv] 参数列表
 * @returns {void}
 */
export function main(argv = process.argv) {
    let options
    try {
        options = parseCliOptions(argv, {
            values: {
                '--root': { key: 'root' },
                '--today': { key: 'today' },
                '--last-release': { key: 'lastReleaseDate' },
            },
            flags: {
                '--json': { key: 'json' },
            },
        })
    } catch (error) {
        process.stderr.write(`[check-audit-gate] 参数错误：${error instanceof Error ? error.message : String(error)}\n`)
        process.exitCode = 2
        return
    }

    try {
        if (options.today !== undefined && !parseDate(options.today)) {
            throw new Error(`Invalid --today：${String(options.today)}（期望合法 YYYY-MM-DD）`)
        }
        if (options.lastReleaseDate !== undefined && !parseDate(options.lastReleaseDate)) {
            throw new Error(`Invalid --last-release：${String(options.lastReleaseDate)}（期望合法 YYYY-MM-DD）`)
        }
        const root = options.root ? resolve(options.root) : REPO_ROOT
        const state = readAuditState(root)
        const result = applyRevisionCheck(evaluateAuditState(state, {
            root,
            today: options.today ?? todayInShanghai(),
            lastReleaseDate: options.lastReleaseDate ?? lastReleaseDateFromGit(root),
        }), root)
        process.stdout.write(options.json ? `${JSON.stringify(result, null, 2)}\n` : `${formatReport(result)}\n`)
        if (!result.ok) {
            process.exitCode = 1
        }
    } catch (error) {
        process.stderr.write(`[check-audit-gate] ${error instanceof Error ? error.message : String(error)}\n`)
        process.exitCode = 2
    }
}

if (isDirectExecution(import.meta.url)) {
    main()
}
