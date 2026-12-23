import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * Node 版本声明与 Vitest 配对契约。
 *
 * 背景：ESLint 10 / `eslint-config-cmyr@3.0.0` 要求 `^22.13.0 || >=24`，Vitest 5 要求
 * `^22.12.0 || ^24.0.0 || >=26.0.0`。`engines.node` 写成 `>=22` 会覆盖 22.0 ~ 22.12 与已 EOL 的 23，
 * README badge 与安装 / 迁移指南也曾停留在 `>=20` / `>=22`。本契约锁定三处同一口径，避免再次漂移。
 *
 * 口径边界：`engines.node` 对齐 `eslint-config-cmyr` / ESLint 10 的声明，表达本库 lint、测试与构建工具链
 * 所需的下限（与上游一致，`>=24` 也包含非 LTS 奇数线）；消费方运行 `dist` 不受该字段硬约束，开发依赖
 * 更窄的下限（如 commitizen 6）另见开发指南。
 */

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const NODE_RANGE = '^22.13.0 || >=24'
const OLD_BADGES = ['node-%3E%3D20-blue.svg', 'node-%3E%3D22-blue.svg']

interface PackageJson {
    engines?: { node?: string }
    devDependencies?: Record<string, string>
}

function read(relativePath: string): string {
    return readFileSync(join(REPO_ROOT, relativePath), 'utf8')
}

/** 解析 shields.io 的 Node badge 文本（要求完整 src 形态，避免命中注释或其它链接）。 */
function decodeNodeBadge(readme: string): string | null {
    const match = /src="https:\/\/img\.shields\.io\/badge\/node-([^"]+)-blue\.svg"/u.exec(readme)
    if (!match?.[1]) {
        return null
    }
    return decodeURIComponent(match[1])
}

describe('Node engines 与文档口径契约', () => {
    it('package.json 的 engines.node 对齐 ESLint 10 与 Vitest 5 的共同下限', () => {
        const pkg = JSON.parse(read('package.json')) as PackageJson
        expect(pkg.engines?.node).toBe(NODE_RANGE)
    })

    it.each(['README.md', 'README.en-US.md'])('%s 的 Node badge 与正文同 engines 一致', (file) => {
        const content = read(file)
        expect(decodeNodeBadge(content)).toBe(NODE_RANGE)
        expect(content).toContain(NODE_RANGE)
        for (const oldBadge of OLD_BADGES) {
            expect(content).not.toContain(oldBadge)
        }
    })

    it.each([
        'docs/guide/installation.md',
        'docs/i18n/en-US/guide/installation.md',
        'docs/guide/primevue-migration.md',
        'docs/i18n/en-US/guide/primevue-migration.md',
        'docs/guide/vuetify-migration.md',
        'docs/i18n/en-US/guide/vuetify-migration.md',
    ])('%s 声明同一 Node 要求且不残留旧口径', (file) => {
        const content = read(file)
        expect(content).toContain(NODE_RANGE)
        expect(content).not.toContain('>=22')
        expect(content).not.toContain('>= 22')
    })
})

describe('Vitest 版本配对契约', () => {
    it('vitest 与 @vitest/coverage-v8 使用同一版本范围', () => {
        const pkg = JSON.parse(read('package.json')) as PackageJson
        const vitest = pkg.devDependencies?.vitest
        expect(vitest).toBe('^5.1.2')
        expect(pkg.devDependencies?.['@vitest/coverage-v8']).toBe(vitest)
    })
})
