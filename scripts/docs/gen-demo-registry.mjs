#!/usr/bin/env node

/**
 * gen-demo-registry：生成文档站 Demo 注册表。
 *
 * 数据源与 `check-example-refs` 共用同一解析器（`collectMarkdownFiles` / `findDemoRefs`），
 * 因此围栏代码 / 行内代码中的 `<demo>` 语法不会进入注册表。
 *
 * 输出 `docs/.vitepress/demo-registry.json`（已跟踪路径，与 `showcase-registry.json` 同目录）：
 * - `routes` 键 = 文档路由（`docs/components/col.md` → `/components/col`）；
 * - 值数组按 markdown 出现顺序排列，与 `.vitepress-demo-plugin__container` 的 DOM 顺序一致；
 * - `key` = 以 `docs/` 为根的 POSIX 相对路径，允许英文页引用中文示例。
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution } from '../shared/cli.mjs'
import { collectMarkdownFiles, docsRoot, findDemoRefs, projectRoot } from './check-example-refs.mjs'

export const REGISTRY_FILE = join(projectRoot, 'docs', '.vitepress', 'demo-registry.json')

/** 文档路径 → VitePress 路由（`index.md` 归一为目录）。 */
export function toRoute(file) {
    const rel = relative(docsRoot, file).split('\\').join('/')
    const rewritten = rel.replace(/^i18n\/([a-z]{2}-[A-Z]{2})\//, '$1/')
    const withoutExt = rewritten.replace(/\.md$/, '')
    const normalized = withoutExt === 'index'
        ? '/'
        : `/${withoutExt.replace(/\/index$/, '')}`
    return normalized === '//' ? '/' : normalized
}

/** 构建注册表对象（不写盘，供守卫复用）。 */
export function buildRegistry() {
    const files = collectMarkdownFiles(docsRoot).sort((a, b) => a.localeCompare(b))
    const routes = {}
    for (const file of files) {
        const refs = findDemoRefs(file, readFileSync(file, 'utf8'))
        if (refs.length === 0) {
            continue
        }
        const route = toRoute(file)
        routes[route] ??= []
        for (const ref of refs) {
            routes[route].push({
                key: relative(docsRoot, ref.resolved).split('\\').join('/'),
                source: relative(projectRoot, file).split('\\').join('/'),
            })
        }
    }
    const sortedRoutes = {}
    for (const key of Object.keys(routes).sort((a, b) => a.localeCompare(b))) {
        sortedRoutes[key] = routes[key]
    }
    return { schemaVersion: 1, routes: sortedRoutes }
}

/** 序列化为稳定 JSON（2 空格 + 末尾换行）。 */
export function serializeRegistry(registry) {
    return `${JSON.stringify(registry, null, 2)}\n`
}

export function writeRegistry(file = REGISTRY_FILE) {
    const registry = buildRegistry()
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, serializeRegistry(registry), 'utf8')
    return registry
}

if (isDirectExecution(import.meta.url)) {
    const registry = writeRegistry()
    const routes = Object.keys(registry.routes).length
    const demos = Object.values(registry.routes).reduce((sum, items) => sum + items.length, 0)
    console.info(`[gen-demo-registry] 写入 ${REGISTRY_FILE}：${routes} 路由 / ${demos} 条引用`)
}
