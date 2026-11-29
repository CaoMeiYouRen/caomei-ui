#!/usr/bin/env node

/**
 * check-qrcode-treeshake：`qrcode` 作为直接依赖时的**摇树行为**机检。
 *
 * 为什么需要它：`qrcode` 自 1.5.0 起改为直接依赖（不再要求消费方单独安装）。这个改动成立的
 * 前提是「消费方不使用 `CaomeiQRCode` 时，`qrcode` 的代码完全不出现在产物里」——否则每个
 * 用户都会无故多背 ~9 KB gzip。本脚本用两个最小 Vite 消费方 fixture 实测并断言：
 *
 * 1. **未使用**：只引入 `CaomeiButton` 并渲染 → 产物中**不得**出现 `qrcode` 的任何特征文案；
 * 2. **使用**：引入并渲染 `CaomeiQRCode` → 产物中**必须**出现特征文案（证明内核真的被打包）。
 *
 * 特征文案取 `qrcode` 源码里的报错字符串（不会被 `caomei-qrcode` 这类类名误命中）。
 *
 * 前提：fixture 必须把业务依赖解析齐全——打包器在**摇树之前**解析整张模块图，任一 import
 * 解析失败都会中止构建，这与「用不用得上」无关（这也是把其他可选 peer 一并链接的原因）。
 *
 * 用法：
 *   node scripts/release/check-qrcode-treeshake.mjs   # 断言不符 exit 1
 */
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { isDirectExecution } from '../shared/cli.mjs'

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const VITE_BIN = join(REPO_ROOT, 'node_modules', '.bin', 'vite')

/** `qrcode` 源码中的特征文案（用于判定内核是否被打进产物） */
const QRCODE_MARKERS = [
    'amount of data is too big to be stored in a QR Code',
    'Minimum version required to store current data',
    'Invalid SJIS character',
]

const CASES = {
    // 用单引号包裹、内部换行以反引号字符串表达，避免双引号转义触发风格规则
    unused: `import { CaomeiButton } from 'caomei-ui'
import { createApp, h } from 'vue'
createApp(() => h(CaomeiButton, null, () => 'ok')).mount('#app')
`,
    used: `import { CaomeiQRCode } from 'caomei-ui'
import { createApp, h } from 'vue'
createApp(() => h(CaomeiQRCode, { value: 'https://example.com/x' })).mount('#app')
`,
}

function linkDependency(root, name) {
    const link = join(root, 'node_modules', name)
    mkdirSync(dirname(link), { recursive: true })
    symlinkSync(join(REPO_ROOT, 'node_modules', name), link, 'dir')
}

function build(label, entryFile) {
    const pkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8'))
    const root = mkdtempSync(join(tmpdir(), `caomei-qr-${label}-`))
    mkdirSync(join(root, 'node_modules'), { recursive: true })
    cpSync(join(REPO_ROOT, 'dist'), join(root, 'node_modules', 'caomei-ui'), { recursive: true })
    for (const dep of [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)]) {
        if (dep === '@nuxt/kit') {
            continue
        }
        linkDependency(root, dep)
    }
    writeFileSync(join(root, 'index.html'), '<!DOCTYPE html><html><body><div id="app"></div><script type="module" src="./main.js"></script></body></html>\n')
    writeFileSync(join(root, 'main.js'), entryFile)
    writeFileSync(join(root, 'vite.config.mjs'), 'export default { build: { minify: true } }\n')
    const result = spawnSync(VITE_BIN, ['build', '--logLevel', 'error'], { cwd: root, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } })
    const output = `${result.stdout ?? ''}${result.stderr ?? ''}`

    let bundle = ''
    /** 入口 chunk（index.html 直接引用的 JS）内容，用于断言内核不在首屏 */
    let entryBundle = ''
    const walk = (dir) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const full = join(dir, entry.name)
            if (entry.isDirectory()) {
                walk(full)
                continue
            }
            if (entry.name.endsWith('.js')) {
                bundle += readFileSync(full, 'utf8')
            }
        }
    }
    try {
        walk(join(root, 'dist'))
        const html = readFileSync(join(root, 'dist', 'index.html'), 'utf8')
        for (const match of html.matchAll(/src="\.\/(assets\/[^"]+\.js)"/gu)) {
            entryBundle += readFileSync(join(root, 'dist', match[1]), 'utf8')
        }
    } catch {
        // 构建失败时无产物，由断言兜底
    }
    rmSync(root, { recursive: true, force: true })

    if (result.status !== 0) {
        throw new Error(`${label}：消费方构建失败（摇树前提是构建可通过）\n${output.slice(-600)}`)
    }
    return {
        inBundle: QRCODE_MARKERS.some((marker) => bundle.includes(marker)),
        inEntry: QRCODE_MARKERS.some((marker) => entryBundle.includes(marker)),
    }
}

export function runChecks() {
    const unused = build('unused', CASES.unused)
    console.info(`[qrcode-treeshake] 不使用 CaomeiQRCode：产物${unused.inBundle ? '含' : '不含'} qrcode 代码`)
    if (unused.inBundle) {
        throw new Error('未使用 CaomeiQRCode 时 qrcode 仍进入产物：直接依赖的前提（可摇掉）不成立')
    }

    const used = build('used', CASES.used)
    console.info(`[qrcode-treeshake] 使用 CaomeiQRCode：产物${used.inBundle ? '含' : '不含'} qrcode 代码${used.inEntry ? '（入口 chunk 也含）' : '（仅异步 chunk）'}`)
    if (!used.inBundle) {
        throw new Error('使用 CaomeiQRCode 时产物缺少 qrcode 代码：内核未被打包，组件将无法编码')
    }
    if (used.inEntry) {
        throw new Error('使用 CaomeiQRCode 时 qrcode 进入入口 chunk：应保持动态 import 分到独立异步 chunk（首屏体积回退）')
    }
}

if (isDirectExecution(import.meta.url)) {
    try {
        runChecks()
        console.info('[qrcode-treeshake] 通过：不用则摇掉、用了则打包')
    } catch (error) {
        console.error(`[qrcode-treeshake] 失败：${error.message}`)
        process.exitCode = 1
    }
}
