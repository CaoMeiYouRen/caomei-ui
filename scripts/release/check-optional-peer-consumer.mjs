#!/usr/bin/env node

/**
 * check-optional-peer-consumer：可选 peer 的**消费方构建行为**实测。
 *
 * 为什么需要它：开发规范 §8 规定，「可选 peer 未安装时如何处理」不能只看本仓 `dist`
 * 里的动态 import 形态（那只证明「未使用面」），必须用最小消费方 fixture 实测。
 * 本脚本把 fixture 建在系统临时目录（不污染仓库），`caomei-ui` 取本仓 `dist` 副本，
 * 依赖以符号链接提供，唯独不提供被验证的 peer，从而让「未安装」成为真实条件。
 *
 * 受测结论（内核注入 + 运行期兜底形态）：
 * - 未安装 peer 时，无论是否使用对应组件，构建都成功（运行期说明符不被静态解析）；
 * - 已安装 peer 但未注入 kernel 时，产物保留裸说明符 `import('vue-echarts')`，浏览器无法解析；
 * - 已注入 kernel 时，内核进入消费方模块图并被正常打包，产物不再保留裸说明符。
 *
 * 打包器覆盖：主路径用 **Vite/Rollup**；另用 **esbuild-only** 复验三条关键路径（不经过 Vite）。
 * webpack 未纳入：本仓未安装 webpack，`pnpm dlx webpack-cli` 在非交互环境会要求安装 CLI；
 * 结论与补测触发条件见治理记录 `2026-11-30-phase48-m3-1-optional-peer-builders.md`。
 *
 * 用法：
 *   node scripts/release/check-optional-peer-consumer.mjs   # 任一断言不符 exit 1
 */
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution } from '../shared/cli.mjs'

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const VITE_BIN = join(REPO_ROOT, 'node_modules', '.bin', 'vite')
const ESBUILD_BIN = join(REPO_ROOT, 'node_modules', '.bin', 'esbuild')

/**
 * 消费方必需的依赖：`vue`（peer）+ 本包全部 `dependencies`（含 `qrcode`）。
 * 打包器在摇树前解析整张模块图，任一 import 解析失败都会中止构建，与被测 peer 无关。
 */
const PACKAGE_DEPS = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')).dependencies
const RUNTIME_DEPS = ['vue', ...Object.keys(PACKAGE_DEPS)]

/**
 * 消费方构建配置：把其它可选 peer 一律 external，隔离出待测 peer。
 *
 * 注入 kernel 时不再 external `vue-echarts` / `echarts`，让内核真实进入消费方产物。
 */
function viteConfig(injectKernel) {
    const chartExternals = injectKernel ? '' : '\'vue-echarts\', \'vue-echarts/style.css\', \'echarts\', /^echarts\\//, '
    return `export default {
    build: {
        rollupOptions: {
            external: [
                ${chartExternals}'md-editor-v3', 'md-editor-v3/lib/style.css', '@vavt/cm-extension', /^@vavt\\//,
            ],
        },
    },
}
`
}

function linkDependency(root, name) {
    const target = join(REPO_ROOT, 'node_modules', name)
    const link = join(root, 'node_modules', name)
    mkdirSync(dirname(link), { recursive: true })
    symlinkSync(target, link, 'dir')
}

function createConsumer({ useChart, withChart, injectKernel }) {
    const root = mkdtempSync(join(tmpdir(), 'caomei-ui-consumer-'))
    try {
        return populateConsumer(root, { useChart, withChart, injectKernel })
    } catch (error) {
        // 夹具创建失败也要清理临时目录
        rmSync(root, { recursive: true, force: true })
        throw error
    }
}

function populateConsumer(root, { useChart, withChart, injectKernel }) {
    mkdirSync(join(root, 'node_modules'), { recursive: true })
    cpSync(join(REPO_ROOT, 'dist'), join(root, 'node_modules', 'caomei-ui'), { recursive: true })
    for (const dep of RUNTIME_DEPS) {
        linkDependency(root, dep)
    }
    if (withChart) {
        linkDependency(root, 'vue-echarts')
        linkDependency(root, 'echarts')
    }
    writeFileSync(join(root, 'index.html'), '<!DOCTYPE html><html><body><div id="app"></div><script type="module" src="./main.js"></script></body></html>\n')
    const main = useChart
        ? [
            'import { createApp, h } from \'vue\'',
            ...(injectKernel ? ['import VChart from \'vue-echarts\''] : []),
            'import { CaomeiChart } from \'caomei-ui\'',
            `createApp(() => h(CaomeiChart, { option: {}, ...(${injectKernel ? '{ kernel: { VChart } }' : '{}'}) })).mount('#app')`,
            '',
        ].join('\n')
        : 'import { createApp, h } from \'vue\'\nimport { CaomeiButton } from \'caomei-ui\'\ncreateApp(() => h(CaomeiButton, null, () => \'ok\')).mount(\'#app\')\n'
    writeFileSync(join(root, 'main.js'), main)
    writeFileSync(join(root, 'vite.config.mjs'), viteConfig(injectKernel))
    return root
}

function build(root) {
    return spawnSync(VITE_BIN, ['build', '--logLevel', 'warn'], {
        cwd: root,
        encoding: 'utf8',
        env: { ...process.env, NO_COLOR: '1' },
    })
}

function assertCase(label, { useChart, withChart, injectKernel }) {
    /** @type {string | undefined} */
    let root
    try {
        root = createConsumer({ useChart, withChart, injectKernel })
        const result = build(root)
        const output = `${result.stdout ?? ''}${result.stderr ?? ''}`
        if (result.status !== 0) {
            throw new Error(`${label}：预期构建成功，实际失败\n${output}`)
        }
        console.info(`[optional-peer] ${label}：构建成功（符合预期）`)
    } finally {
        if (root) {
            rmSync(root, { recursive: true, force: true })
        }
    }
}

/**
 * esbuild-only 消费方：不经过 Vite/Rollup，用 esbuild 直接打包同一个夹具。
 *
 * 与 Vite 用例同口径：「已安装但未注入」把待测 peer 标为 external 以证明产物保留裸说明符；
 * 「未安装 + 使用」不 external（dist 若回归静态 import 会直接失败）；注入 kernel 时内核真实进入产物，
 * 并断言产物不再保留裸说明符。
 */
function assertEsbuildCase(label, { useChart, withChart, injectKernel }) {
    /** @type {string | undefined} */
    let root
    try {
        root = createConsumer({ useChart, withChart, injectKernel })
        const external = ['--external:vue', '--external:md-editor-v3', '--external:@vavt/*']
        /*
         * 只有「已安装但未注入 kernel」才 external 待测 peer：此时外部化是为了证明产物保留裸说明符。
         * 「未安装 + 使用」不能 external——否则 esbuild 根本不解析该说明符，用例退化为同义反复；
         * 不 external 时，dist 若回归为静态 import 会直接构建失败，运行期说明符则被保留。
         */
        if (useChart && withChart && !injectKernel) {
            external.push('--external:vue-echarts', '--external:echarts')
        }
        const result = spawnSync(
            ESBUILD_BIN,
            ['main.js', '--bundle', '--format=esm', '--outfile=out.js', '--log-level=warning', ...external],
            { cwd: root, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } },
        )
        const output = `${result.stdout ?? ''}${result.stderr ?? ''}`
        if (result.status !== 0) {
            throw new Error(`esbuild ${label}：预期构建成功，实际失败\n${output}`)
        }
        if (injectKernel) {
            const bundle = readFileSync(join(root, 'out.js'), 'utf8')
            if (/from\s*["']vue-echarts["']/.test(bundle)) {
                throw new Error(`esbuild ${label}：注入 kernel 后产物仍保留裸说明符 vue-echarts`)
            }
        }
        console.info(`[optional-peer] esbuild ${label}：构建成功（符合预期）`)
    } finally {
        if (root) {
            rmSync(root, { recursive: true, force: true })
        }
    }
}

export function runChecks() {
    assertCase('未安装 + 未使用', { useChart: false, withChart: false })
    assertCase('未安装 + 使用', { useChart: true, withChart: false })
    assertCase('已安装 + 未使用', { useChart: false, withChart: true })
    assertCase('已安装 + 使用（未注入）', { useChart: true, withChart: true })
    assertCase('已安装 + 使用（注入 kernel）', {
        useChart: true,
        withChart: true,
        injectKernel: true,
    })
    assertEsbuildCase('未安装 + 未使用', { useChart: false, withChart: false })
    assertEsbuildCase('未安装 + 使用', { useChart: true, withChart: false })
    assertEsbuildCase('已安装 + 使用（未注入）', { useChart: true, withChart: true })
    assertEsbuildCase('已安装 + 使用（注入 kernel）', {
        useChart: true,
        withChart: true,
        injectKernel: true,
    })
}

if (isDirectExecution(import.meta.url)) {
    try {
        runChecks()
        console.info('[optional-peer] 全部通过：可选 peer 的消费方构建行为与内核注入口径一致')
    } catch (error) {
        console.error(`[optional-peer] 失败：${error.message}`)
        process.exitCode = 1
    }
}
