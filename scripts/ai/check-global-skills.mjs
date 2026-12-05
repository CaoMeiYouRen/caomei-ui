#!/usr/bin/env node

/**
 * check-global-skills：检查项目依赖的全局技能是否安装在用户级目录。
 *
 * 依据：[AI 资产治理 §3.1](../../docs/standards/ai-governance.md) 与 issue #114：
 * `security-guardian` / `ui-validator` 以全局 canonical 技能为主，项目只维护 `.ai/overrides/skills/*.md`。
 * 全局技能由用户安装，项目不自动安装；CI 使用 `--allow-missing` 只做非阻断提示。
 *
 * 查找目录（按顺序）：
 * - `~/.config/opencode/skills`
 * - `~/.copilot/skills`
 * - `~/.claude/skills`
 * - `~/.agents/skills`
 *
 * 用法：
 *   pnpm check:global-skills                 # 缺失即 exit 1
 *   pnpm check:global-skills --allow-missing # 缺失只提示，exit 0
 *
 * 退出码：0 全部已安装或允许缺失；1 缺少技能；2 参数错误。
 */
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { isDirectExecution, parseCliOptions } from '../shared/cli.mjs'

export const GLOBAL_SKILLS = ['security-guardian', 'ui-validator']

export const GLOBAL_SKILL_DIRS = [
    join(homedir(), '.config/opencode/skills'),
    join(homedir(), '.copilot/skills'),
    join(homedir(), '.claude/skills'),
    join(homedir(), '.agents/skills'),
]

/**
 * 在用户级目录中查找全局技能。
 *
 * @param {string} name 技能名
 * @param {string[]} [dirs] 查找目录
 * @returns {string | null} `SKILL.md` 路径；未找到返回 null
 */
export function findGlobalSkill(name, dirs = GLOBAL_SKILL_DIRS) {
    for (const dir of dirs) {
        const file = join(dir, name, 'SKILL.md')
        if (existsSync(file)) {
            return file
        }
    }
    return null
}

/**
 * 检查全局技能安装是否包含 `references/` 下的 markdown。
 *
 * @param {string} name 技能名
 * @param {string[]} [dirs] 查找目录
 * @returns {{ name: string, path: string, references: boolean } | null} 安装信息；未找到返回 null
 */
export function inspectGlobalSkill(name, dirs = GLOBAL_SKILL_DIRS) {
    for (const dir of dirs) {
        const skillDir = join(dir, name)
        const file = join(skillDir, 'SKILL.md')
        if (!existsSync(file)) {
            continue
        }
        const referencesDir = join(skillDir, 'references')
        let references = false
        try {
            references = existsSync(referencesDir)
                && readdirSync(referencesDir).some((entry) => entry.endsWith('.md'))
        } catch {
            references = false
        }
        return { name, path: file, references }
    }
    return null
}

/**
 * 检查全部全局技能。
 *
 * @param {{ dirs?: string[], skills?: string[] }} [options] 查找参数
 * @returns {{ found: Array<{ name: string, path: string }>, missing: string[] }} 检查结果
 */
export function checkGlobalSkills(options = {}) {
    const dirs = options.dirs ?? GLOBAL_SKILL_DIRS
    const skills = options.skills ?? GLOBAL_SKILLS
    const found = []
    const partial = []
    const missing = []
    for (const name of skills) {
        const info = inspectGlobalSkill(name, dirs)
        if (!info) {
            missing.push(name)
        } else if (!info.references) {
            partial.push({ ...info, reason: '缺少 references/ 下的 markdown' })
        } else {
            found.push(info)
        }
    }
    return { found, partial, missing }
}

/**
 * 缺失时的安装提示。
 *
 * @param {string} name 技能名
 * @returns {string}
 */
export function installHint(name) {
    return `未找到全局技能 ${name}；请从 CaoMeiYouRen/cmyr-skills-agents 的安装流程装到用户级 skills 目录（安装需用户明确授权）。`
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
            flags: {
                '--allow-missing': { key: 'allowMissing' },
            },
        })
    } catch (error) {
        process.stderr.write(`[check-global-skills] 参数错误：${error instanceof Error ? error.message : String(error)}\n`)
        process.exitCode = 2
        return
    }

    const { found, partial, missing } = checkGlobalSkills()
    for (const item of found) {
        process.stdout.write(`[check-global-skills] OK：${item.name} -> ${item.path}\n`)
    }
    for (const item of partial) {
        process.stderr.write(`[check-global-skills] 部分安装：${item.name}（${item.reason}）\n`)
    }
    for (const name of missing) {
        process.stderr.write(`[check-global-skills] ${installHint(name)}\n`)
    }
    const invalid = missing.length > 0 || partial.length > 0
    if (invalid && !options.allowMissing) {
        process.exitCode = 1
    } else if (!invalid) {
        process.stdout.write('[check-global-skills] 全部全局技能已安装\n')
    }
}

if (isDirectExecution(import.meta.url)) {
    main()
}
