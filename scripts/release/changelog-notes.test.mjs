import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { prepare as guardPrepare, stripCustomPrefix } from './changelog-notes-guard.mjs'
import { prepare as restorePrepare } from './changelog-notes-restore.mjs'
import { clearFullNotes, getFullNotes } from './changelog-notes-state.mjs'

const tempDirs = []

afterAll(() => {
    for (const dir of tempDirs) {
        rmSync(dir, { recursive: true, force: true })
    }
})

beforeEach(() => {
    clearFullNotes()
})

function createFixture(files = {}) {
    const root = mkdtempSync(join(tmpdir(), 'changelog-notes-'))
    tempDirs.push(root)
    for (const [file, content] of Object.entries(files)) {
        const target = join(root, file)
        mkdirSync(join(target, '..'), { recursive: true })
        writeFileSync(target, content, 'utf8')
    }
    return root
}

const CUSTOM = '## 1.2.3 主要改动\n\n- 内容'
const COMMIT = '# [1.2.3](https://example.com) (2026-01-01)\n\n### 新功能\n\n- 条目'
const FULL = `${CUSTOM}\n\n---\n\n${COMMIT}`
const FULL_PLAIN = `${CUSTOM}\n\n${COMMIT}`

describe('stripCustomPrefix', () => {
    it('移除自定义段与分隔符，只保留提交分组', () => {
        expect(stripCustomPrefix(FULL, CUSTOM)).toBe(COMMIT)
    })

    it('兼容 semantic-release 的 \n\n 分隔（无 ---）', () => {
        expect(stripCustomPrefix(FULL_PLAIN, CUSTOM)).toBe(COMMIT)
    })

    it('自定义段缺失时原样返回', () => {
        expect(stripCustomPrefix(COMMIT, CUSTOM)).toBe(COMMIT)
        expect(stripCustomPrefix(FULL, '')).toBe(FULL)
    })
})

describe('changelog notes guard / restore', () => {
    it('guard 暂存完整 notes 并只交给 changelog 提交分组，restore 恢复完整 notes', async () => {
        const root = createFixture({ 'docs/release-notes/1.2.3.md': CUSTOM })
        const context = { cwd: root, nextRelease: { version: '1.2.3', notes: FULL } }

        await guardPrepare({}, context)
        expect(context.nextRelease.notes).toBe(COMMIT)
        expect(getFullNotes()).toBe(FULL)

        await restorePrepare({}, context)
        expect(context.nextRelease.notes).toBe(FULL)
        expect(getFullNotes()).toBe('')
    })

    it('无自定义段时 guard / restore 不改变 notes', async () => {
        const root = createFixture()
        const context = { cwd: root, nextRelease: { version: '1.2.4', notes: COMMIT } }

        await guardPrepare({}, context)
        expect(context.nextRelease.notes).toBe(COMMIT)
        await restorePrepare({}, context)
        expect(context.nextRelease.notes).toBe(COMMIT)
    })
})
