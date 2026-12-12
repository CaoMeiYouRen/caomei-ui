import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * 发布预检单测去重契约。
 *
 * 背景：`verify` 内含 `test`，发布预检又单独跑 `test:coverage`，同一套单测跑两遍。
 * 约定：
 * 1. `verify` 保持「静态 → 单测 → 构建 → 治理」的常规链路；
 * 2. `verify:release` 用 `test:coverage` 替代 `test`，覆盖率校验紧随其后；
 * 3. 发布工作流与 `manual-release` 只调用 `verify:release`，不再单独调用 `verify` + `test:coverage`。
 */

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

function read(relative: string): string {
    return readFileSync(join(REPO_ROOT, relative), 'utf8')
}

function scripts(): Record<string, string> {
    const pkg = JSON.parse(read('package.json')) as { scripts?: Record<string, string> }
    return pkg.scripts ?? {}
}

describe('发布预检单测去重', () => {
    it('verify 保持常规链路，verify:release 用覆盖率替代单测', () => {
        const all = scripts()
        expect(all.verify).toContain('pnpm verify:static && pnpm test && pnpm verify:build && pnpm governance:check')
        expect(all.verify).not.toContain('test:coverage')
        expect(all['verify:release']).toContain('pnpm verify:static && pnpm test:coverage && pnpm check:coverage && pnpm verify:build && pnpm governance:check')
        expect(all['verify:release']).not.toMatch(/&& pnpm test &&/u)
    })

    it('verify:release 引用的脚本全部存在（防拼写漂移）', () => {
        const all = scripts()
        const referenced = [...all['verify:release'].matchAll(/pnpm ([a-z0-9:-]+)/gu)].map((match) => match[1])
        expect(referenced.length).toBeGreaterThan(0)
        for (const name of referenced) {
            expect(all[name], `缺少脚本 ${name}`).toBeTypeOf('string')
        }
    })

    it('发布工作流与 manual-release 只调用 verify:release', () => {
        const workflow = read('.github/workflows/release.yml')
        expect(workflow).toContain('run: pnpm verify:release')
        expect(workflow).not.toContain('pnpm test:coverage')
        expect(workflow).not.toContain('pnpm check:coverage')

        const manual = read('scripts/release/manual-release.mjs')
        expect(manual).toContain('[\'verify:release\']')
        expect(manual).not.toContain('[\'verify\']')
        expect(manual).not.toContain('[\'test:coverage\']')
    })
})
