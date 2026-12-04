import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, devices } from '@playwright/test'

/**
 * 跨内核定向回归配置（Firefox / WebKit）。
 *
 * 与主 `playwright.config.ts` 隔离：只跑 `cross-browser.e2e.ts`，不把 Chromium 常驻用例
 * 复制到其他内核，避免默认 E2E 成本翻倍。覆盖面取「浮层定位 / 表单键盘 / 移动手势 / 滚动锁」
 * 四条最容易暴露内核差异的路径。
 *
 * 入口：`pnpm test:e2e:firefox` / `pnpm test:e2e:webkit` / `pnpm test:e2e:cross-browser`。
 * 两个 project 可按 `--project` 单独执行；默认两个都跑。
 */

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** 与主 E2E 共用夹具端口；本地 `reuseExistingServer` 允许复用已启动的 dev server */
const E2E_PORT = 4501
const E2E_BASE_URL = `http://127.0.0.1:${E2E_PORT}`

export default defineConfig({
    testDir: './test/e2e',
    testMatch: '**/cross-browser.e2e.ts',
    fullyParallel: false,
    forbidOnly: Boolean(process.env.CI),
    retries: 0,
    workers: 1,
    reporter: [['list']],
    outputDir: 'test-results/cross-browser',
    use: {
        baseURL: E2E_BASE_URL,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        reducedMotion: 'reduce',
    },
    projects: [
        {
            name: 'firefox',
            use: {
                ...devices['Desktop Firefox'],
                viewport: { width: 1280, height: 800 },
            },
        },
        {
            name: 'webkit',
            use: {
                ...devices['Desktop Safari'],
                viewport: { width: 1280, height: 800 },
            },
        },
    ],
    webServer: {
        command: 'pnpm exec vite --config test/e2e/fixtures/vite.config.ts',
        url: E2E_BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        cwd: dirname,
    },
})
