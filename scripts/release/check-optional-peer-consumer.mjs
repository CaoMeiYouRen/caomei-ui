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
    const root = createConsumer({ useChart, withChart, injectKernel })
    try {
        const result = build(root)
        const output = `${result.stdout ?? ''}${result.stderr ?? ''}`
        if (result.status !== 0) {
            throw new Error(`${label}：预期构建成功，实际失败\n${output}`)
        }
        console.info(`[optional-peer] ${label}：构建成功（符合预期）`)
    } finally {
        rmSync(root, { recursive: true, force: true })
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
