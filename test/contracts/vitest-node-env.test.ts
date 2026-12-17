import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * 测试运行环境契约：`vitest.config.ts` 必须把 `NODE_ENV` 固定为 `test`。
 *
 * 背景：外部 shell / CI 注入 `NODE_ENV=production` 时，Vitest 会沿用该值，
 * 导致 `warnDev` 静默、Vue 解析到生产构建，告警类断言（如 `use-locale.test.ts`）随环境失败。
 * 需要验证生产静默的用例用 `vi.stubEnv('NODE_ENV', 'production')` 临时覆盖并在用例后还原。
 */

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const CONFIG_FILE = join(REPO_ROOT, 'vitest.config.ts')

describe('Vitest 运行环境契约', () => {
    it('默认 NODE_ENV 固定为 test', () => {
        expect(process.env.NODE_ENV).toBe('test')
    })

    it('vitest.config.ts 在配置求值阶段固定 NODE_ENV=test', () => {
        const source = readFileSync(CONFIG_FILE, 'utf8')

        expect(source).toMatch(/^process\.env\.NODE_ENV = 'test'$/m)
    })
})
