import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, devices } from '@playwright/test'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** 夹具服务端口：避开 playground（4400）与文档站预览（4173） */
const E2E_PORT = 4501
const E2E_BASE_URL = `http://127.0.0.1:${E2E_PORT}`

/** 以 root 运行（容器内常见）时 Chromium 必须关闭沙箱，普通开发机保留沙箱 */
const IS_ROOT = typeof process.getuid === 'function' && process.getuid() === 0

/**
 * Chromium 启动参数（测试规范 §7）：
 * - `--disable-dev-shm-usage`：容器内 `/dev/shm` 过小；
 * - `--no-sandbox`：仅在 CI 或 root 下下发，本地开发保留沙箱；
 * - `--no-zygote`：root 容器内 zygote 会导致渲染进程在**交互时**崩溃（`Target crashed`，既有用例
 *   同样命中，属环境而非用例问题）；关闭 zygote 后恢复，且仍可创建多个 context。`--single-process`
 *   虽同样绕过崩溃，但会阻止创建第二个 context，故不采用（口径见测试规范 §7）；
 * - `/tmp` 不可写的环境以 `TMPDIR=<可写目录> pnpm test:e2e` 运行。
 */
const CHROMIUM_ARGS = [
    '--disable-dev-shm-usage',
    ...(process.env.CI || IS_ROOT ? ['--no-sandbox'] : []),
    ...(IS_ROOT ? ['--no-zygote'] : []),
]

/**
 * 响应式设计 §4 的验收视口（mobile 390×844 / tablet 768×1024 / desktop 1280×800），
 * 另加六条**定向**档（mobile-320 / gap-900 / mobile-360 / mobile-414 / wide-1536 / desktop-1920，
 * 只承载响应式用例）。每个视口一个 project、常驻用例跑三遍；desktop 档同时承担形态回归。
 *
 * 设备描述符取对应形态（手机 / 平板 / 桌面），视口按 §4 覆盖——库内断点只消费视口宽度，
 * 但 UA / 触摸 / DPR 保持形态一致，避免「名为手机实为桌面 UA」的失真（`isMobile` 影响
 * meta viewport 与滚动条渲染）。
 *
 * **定向档（`only: 'responsive'`）的成本口径**：`testMatch` 收窄到 `responsive.e2e.ts`，
 * 故只放大响应式用例、不放大其余 E2E 用例（全量档仍为 3 条）。
 */
interface E2EProject {
    name: string
    device: keyof typeof devices
    width: number
    height: number
    /** 定向承载面：`responsive` = 只跑响应式 spec（矩阵扩面档，非全量回归档） */
    only?: 'responsive'
}

/**
 * 矩阵档视口（配置侧的单点定义）：`PROJECTS` 由本表展开。
 * 装置侧（`test/e2e/responsive.e2e.ts`）不跨项目 import 本文件（composite 项目的 TS6305），
 * 改由该文件内的「矩阵档口径」用例在运行时读回 `test.info().config.projects` 对账。
 */
export const MATRIX_VIEWPORTS = {
    mobile: { width: 390, height: 844 },
    tablet: { width: 768, height: 1024 },
    desktop: { width: 1280, height: 800 },
    /** 极窄档：现实最小手机宽度（sm 档内部点） */
    mobile320: { width: 320, height: 568 },
    /** 空档档：`sm` / `md` 命名之外的 769–1023px 区间内部点 */
    gap900: { width: 900, height: 1024 },
    /** 主流移动档：360 宽（Android 常见宽度） */
    mobile360: { width: 360, height: 800 },
    /** 主流移动档：414 宽（大屏手机） */
    mobile414: { width: 414, height: 896 },
    /** 宽屏档：1536×960（2K 笔记本常见可用区） */
    wide1536: { width: 1536, height: 960 },
    /** 宽屏档：1920×1080（桌面全高清） */
    desktop1920: { width: 1920, height: 1080 },
} as const

const PROJECTS: E2EProject[] = [
    { name: 'mobile', device: 'Pixel 5', ...MATRIX_VIEWPORTS.mobile },
    { name: 'tablet', device: 'Galaxy Tab S4', ...MATRIX_VIEWPORTS.tablet },
    { name: 'desktop', device: 'Desktop Chrome', ...MATRIX_VIEWPORTS.desktop },
    { name: 'mobile-320', device: 'Galaxy S9+', ...MATRIX_VIEWPORTS.mobile320, only: 'responsive' },
    { name: 'gap-900', device: 'Galaxy Tab S4', ...MATRIX_VIEWPORTS.gap900, only: 'responsive' },
    { name: 'mobile-360', device: 'Pixel 5', ...MATRIX_VIEWPORTS.mobile360, only: 'responsive' },
    { name: 'mobile-414', device: 'Pixel 5', ...MATRIX_VIEWPORTS.mobile414, only: 'responsive' },
    { name: 'wide-1536', device: 'Desktop Chrome', ...MATRIX_VIEWPORTS.wide1536, only: 'responsive' },
    { name: 'desktop-1920', device: 'Desktop Chrome', ...MATRIX_VIEWPORTS.desktop1920, only: 'responsive' },
]

/**
 * CI 并发数：默认 1（PR 交互门禁保持串行，避免资源竞争放大既有 flaky）；
 * 周回归全量套件可用 `PLAYWRIGHT_WORKERS=2`（或更高）显式提升并发。
 */
const CI_WORKERS = Number(process.env.PLAYWRIGHT_WORKERS ?? '')
const DEFAULT_WORKERS = process.env.CI ? 1 : undefined
const WORKERS = Number.isInteger(CI_WORKERS) && CI_WORKERS > 0 ? CI_WORKERS : DEFAULT_WORKERS

export default defineConfig({
    testDir: './test/e2e',
    testMatch: '**/*.e2e.ts',
    /** 画廊回归与文档站主题隔离跑在文档站产物上（独立配置 `playwright.gallery.config.ts`），夹具 project 须排除 */
    testIgnore: ['**/gallery.e2e.ts', '**/docs-theme-isolation.e2e.ts', '**/docs-prose-typography.e2e.ts', '**/docs-image-preview-zoom.e2e.ts', '**/cross-browser.e2e.ts'],
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    workers: WORKERS,
    reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
    /** 报告与 trace 落 gitignored 目录（测试规范 §7）；`outputDir` 只清空自身，不动 `test-results/<批次>/` */
    outputDir: 'test-results/e2e',
    use: {
        baseURL: E2E_BASE_URL,
        trace: 'on-first-retry',
        launchOptions: { args: CHROMIUM_ARGS },
        /**
         * 布局断言基于几何，统一以 reduced-motion 运行以消除入场动画（scale / opacity）对
         * `boundingBox()` 的干扰，使测量确定性可复现（相关组件样式声明了 reduced-motion 分支）。
         *
         * **代价**：本套用例不再经过默认动效路径；该路径已由 `test/e2e/focus-and-motion.e2e.ts` 的
         * `no-preference` 描述块补回常驻覆盖（见 docs/design/governance/2026-09-28-m4-test-regression.md）。
         * 动效的一次性实测见 `docs/design/governance/2026-09-16-m3-demo-motion-validation.md`。
         */
        reducedMotion: 'reduce',
    },
    projects: PROJECTS.map(({ name, device, width, height, only }) => ({
        name,
        /** 定向档只跑响应式 spec（矩阵扩面），其余 project 保持全量匹配 */
        ...(only === 'responsive' ? { testMatch: '**/responsive.e2e.ts' } : {}),
        use: {
            ...devices[device],
            viewport: { width, height },
        },
    })),
    webServer: {
        command: 'pnpm exec vite --config test/e2e/fixtures/vite.config.ts',
        url: E2E_BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        cwd: dirname,
    },
})
