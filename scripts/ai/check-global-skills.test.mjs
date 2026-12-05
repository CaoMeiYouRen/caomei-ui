import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { checkGlobalSkills, findGlobalSkill, inspectGlobalSkill, installHint } from './check-global-skills.mjs'

const tempDirs = []

afterAll(() => {
    for (const dir of tempDirs) {
        rmSync(dir, { recursive: true, force: true })
    }
})

/**
 * 构造包含指定技能的临时目录。
 *
 * @param {string[]} skills 技能名
 * @returns {string} 临时目录
 */
function createGlobalDir(skills, { references = true } = {}) {
    const dir = mkdtempSync(join(tmpdir(), 'check-global-skills-'))
    tempDirs.push(dir)
    for (const name of skills) {
        const skillDir = join(dir, name)
        mkdirSync(skillDir, { recursive: true })
        writeFileSync(join(skillDir, 'SKILL.md'), `# ${name}\n`)
        if (references) {
            mkdirSync(join(skillDir, 'references'), { recursive: true })
            writeFileSync(join(skillDir, 'references', 'guide.md'), '# guide\n')
        }
    }
    return dir
}

describe('check-global-skills', () => {
    it('全部技能存在时通过', () => {
        const dir = createGlobalDir(['security-guardian', 'ui-validator'])
        const result = checkGlobalSkills({ dirs: [dir] })
        expect(result.missing).toEqual([])
        expect(result.found.map((item) => item.name)).toEqual(['security-guardian', 'ui-validator'])
        expect(result.partial).toEqual([])
    })

    it('只有 SKILL.md、缺 references 时列为部分安装', () => {
        const dir = createGlobalDir(['security-guardian', 'ui-validator'], { references: false })
        const result = checkGlobalSkills({ dirs: [dir] })
        expect(result.missing).toEqual([])
        expect(result.partial.map((item) => item.name)).toEqual(['security-guardian', 'ui-validator'])
    })

    it('缺少技能时列出缺失项', () => {
        const dir = createGlobalDir(['security-guardian'])
        const result = checkGlobalSkills({ dirs: [dir] })
        expect(result.missing).toEqual(['ui-validator'])
        expect(result.found.map((item) => item.name)).toEqual(['security-guardian'])
    })

    it('inspectGlobalSkill 返回 references 完整性', () => {
        const complete = createGlobalDir(['ui-validator'])
        const partial = createGlobalDir(['ui-validator'], { references: false })
        expect(inspectGlobalSkill('ui-validator', [complete]).references).toBe(true)
        expect(inspectGlobalSkill('ui-validator', [partial]).references).toBe(false)
    })

    it('findGlobalSkill 在多个目录中按顺序查找', () => {
        const first = createGlobalDir([])
        const second = createGlobalDir(['ui-validator'])
        expect(findGlobalSkill('ui-validator', [first, second])).toBe(join(second, 'ui-validator', 'SKILL.md'))
        expect(findGlobalSkill('security-guardian', [first, second])).toBeNull()
    })

    it('安装提示包含技能名与安装来源', () => {
        const hint = installHint('ui-validator')
        expect(hint).toContain('ui-validator')
        expect(hint).toContain('cmyr-skills-agents')
        expect(hint).toContain('用户明确授权')
    })
})

describe('check-global-skills CLI', () => {
    it('--allow-missing 缺失时 exit 0；严格模式 exit 1', () => {
        const home = mkdtempSync(join(tmpdir(), 'check-global-skills-cli-'))
        tempDirs.push(home)
        mkdirSync(join(home, '.config', 'opencode', 'skills'), { recursive: true })
        const env = { ...process.env, HOME: home, USERPROFILE: home }
        const script = join(process.cwd(), 'scripts/ai/check-global-skills.mjs')

        const allowed = spawnSync(process.execPath, [script, '--allow-missing'], { encoding: 'utf8', env })
        expect(allowed.status).toBe(0)
        expect(allowed.stderr).toContain('未找到全局技能')

        const strict = spawnSync(process.execPath, [script], { encoding: 'utf8', env })
        expect(strict.status).toBe(1)
    })
})
