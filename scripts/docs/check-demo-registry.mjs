#!/usr/bin/env node

/**
 * check-demo-registry：Demo 注册表一致性守卫。
 *
 * 1. 重新生成注册表，与入库的 `docs/.vitepress/demo-registry.json` 逐字比对；
 * 2. 每个 `key` 必须在 `docs/` 下存在；
 * 3. 每个 `source` 必须是 docs 内的 markdown；
 * 4. 路由键以 `/` 开头、值数组非空。
 *
 * 解析器复用 `gen-demo-registry`（其内部又复用 `check-example-refs`），不另写正则。
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isDirectExecution } from '../shared/cli.mjs'
import { docsRoot, projectRoot } from './check-example-refs.mjs'
import { buildRegistry, REGISTRY_FILE, serializeRegistry } from './gen-demo-registry.mjs'

/** 校验注册表结构，返回问题列表。 */
export function validateRegistry(registry) {
    const issues = []
    if (registry?.schemaVersion !== 1) {
        issues.push('schemaVersion 应为 1')
    }
    const routes = registry?.routes
    if (!routes || typeof routes !== 'object') {
        issues.push('routes 缺失')
        return issues
    }
    for (const [route, items] of Object.entries(routes)) {
        if (!route.startsWith('/')) {
            issues.push(`路由 ${route} 应以 / 开头`)
        }
        if (!Array.isArray(items) || items.length === 0) {
            issues.push(`路由 ${route} 的示例列表为空`)
            continue
        }
        for (const item of items) {
            if (typeof item.key !== 'string' || (!item.key.startsWith('examples/') && !item.key.startsWith('i18n/'))) {
                issues.push(`路由 ${route} 的 key 非法：${String(item.key)}`)
            }
            if (typeof item.source !== 'string' || !item.source.startsWith('docs/')) {
                issues.push(`路由 ${route} 的 source 非法：${String(item.source)}`)
            }
        }
    }
    return issues
}

export function runDemoRegistryCheck(file = REGISTRY_FILE) {
    if (!existsSync(file)) {
        return { ok: false, messages: [`注册表不存在：${file}`] }
    }
    const expected = serializeRegistry(buildRegistry())
    const actual = readFileSync(file, 'utf8')
    const messages = []
    if (actual !== expected) {
        messages.push('注册表与 markdown 引用不一致，请运行 `pnpm docs:gen`')
    }
    const registry = JSON.parse(actual)
    messages.push(...validateRegistry(registry))
    for (const [route, items] of Object.entries(registry.routes ?? {})) {
        for (const item of items) {
            if (!existsSync(join(docsRoot, item.key))) {
                messages.push(`路由 ${route} 的示例不存在：docs/${item.key}`)
            }
            if (!existsSync(join(projectRoot, item.source))) {
                messages.push(`路由 ${route} 的来源不存在：${item.source}`)
            }
        }
    }
    return { ok: messages.length === 0, messages }
}

if (isDirectExecution(import.meta.url)) {
    const { ok, messages } = runDemoRegistryCheck()
    if (!ok) {
        for (const message of messages) {
            console.error(`[check-demo-registry] ${message}`)
        }
        process.exit(1)
    }
    console.info('[check-demo-registry] OK：注册表与 markdown 引用一致，示例路径均存在')
}
