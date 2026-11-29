import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * `qrcode` 的**依赖形态与按需加载契约**。
 *
 * 背景：`qrcode` 自 1.5.0 起从「可选 peer」改为**直接依赖**（消费方无需单独安装）。该改动成立
 * 的前提有三条，本文件逐条锁定：
 *
 * 1. 出现在 `dependencies` 且**不在** `peerDependencies`（否则又变成消费方负担）；
 * 2. 仍列入 tsdown `external`（不被内联进产物，由消费方打包器解析）；
 * 3. 加载器保持**动态 `import()`**（未使用组件时可被摇树整体丢弃；实测见
 *    `docs/design/governance/2026-11-29-qrcode-direct-dependency.md` 与
 *    `pnpm check:qrcode-treeshake`）。
 *
 * 「未安装时消费方能否构建」不再适用：直接依赖随本库安装，构建期必然可解析。
 */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
    dependencies?: Record<string, string>
    peerDependencies?: Record<string, string>
    peerDependenciesMeta?: Record<string, { optional?: boolean }>
}

describe('qrcode 依赖形态', () => {
    it('列入 dependencies 且不再是 peer', () => {
        expect(pkg.dependencies, 'qrcode 应为直接依赖').toHaveProperty('qrcode')
        expect(pkg.peerDependencies ?? {}, 'qrcode 不得再声明为 peer').not.toHaveProperty('qrcode')
        expect(pkg.peerDependenciesMeta ?? {}, 'qrcode 不得再有可选 peer 元数据').not.toHaveProperty('qrcode')
    })

    it('仍在 tsdown external 中（不内联进产物）', () => {
        const tsdown = readFileSync(join(ROOT, 'tsdown.config.ts'), 'utf8')
        expect(tsdown).toContain('\'qrcode\'')
    })

    it('加载器以动态 import 按需加载（未使用时可摇掉）', () => {
        const loader = readFileSync(join(ROOT, 'src/components/qrcode/qrcode-loader.ts'), 'utf8')
        expect(loader, '动态 import 才能进独立 chunk 并被摇树丢弃').toContain('import(\'qrcode\')')
        expect(loader, '不再保留「未安装 peer」的告警分支').not.toContain('未安装')
    })
})
