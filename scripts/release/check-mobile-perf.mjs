#!/usr/bin/env node
/**
 * check-mobile-perf：移动端性能基线探针的统一入口。
 *
 * 读取 `scripts/release/mobile-perf-budget.json` 的预算，运行
 * `test/e2e/mobile-perf.e2e.ts`（Playwright desktop + mobile 档；同一预算同时校验桌面与
 * 移动设备描述符视口），超预算即非零退出。
 *
 * 前置：`pnpm build`（包体读数来自 `dist/`）。
 * 用法：`pnpm check:mobile-perf`
 */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const budget = JSON.parse(readFileSync(join(ROOT, 'scripts/release/mobile-perf-budget.json'), 'utf8'))

process.stdout.write(`[check-mobile-perf] 预算：${JSON.stringify(budget)}\n`)

const result = spawnSync(
    'pnpm',
    // `--workers=1`：desktop / mobile 两支串行执行，避免并发争用 CPU 影响首屏 / 帧间隔读数
    ['exec', 'playwright', 'test', 'test/e2e/mobile-perf.e2e.ts', '--project=desktop', '--project=mobile', '--workers=1'],
    { cwd: ROOT, stdio: 'inherit' },
)

if (result.status !== 0) {
    process.stderr.write('[check-mobile-perf] 未通过：读数超出预算或探针执行失败\n')
    process.exit(result.status ?? 1)
}

process.stdout.write('[check-mobile-perf] 通过：desktop / mobile 两支的首屏 / 长列表 / 动画帧 / 包体均在预算内\n')
