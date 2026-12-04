import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { validateRegistry } from './check-demo-registry.mjs'
import { docsRoot } from './check-example-refs.mjs'
import { buildRegistry, serializeRegistry, toRoute } from './gen-demo-registry.mjs'

/** Demo 注册表装置的最小契约：路由归一、结构校验、序列化稳定。 */
describe('demo 注册表', () => {
    it('路由归一：index 归为目录，普通页去掉 .md', () => {
        expect(toRoute(join(docsRoot, 'components/col.md'))).toBe('/components/col')
        expect(toRoute(join(docsRoot, 'i18n/en-US/components/col.md'))).toBe('/en-US/components/col')
        expect(toRoute(join(docsRoot, 'guide/index.md'))).toBe('/guide')
        expect(toRoute(join(docsRoot, 'index.md'))).toBe('/')
    })

    it('生成的注册表通过结构校验且键值有序', () => {
        const registry = buildRegistry()
        expect(validateRegistry(registry)).toEqual([])
        const routes = Object.keys(registry.routes)
        expect(routes.length).toBeGreaterThan(0)
        expect(routes).toEqual([...routes].sort((a, b) => a.localeCompare(b)))
        const serialized = serializeRegistry(registry)
        expect(serialized.endsWith('\n')).toBe(true)
        expect(serializeRegistry(registry)).toBe(serialized)
    })

    it('结构校验能拦下空路由与越界 key', () => {
        expect(validateRegistry({ schemaVersion: 1, routes: { 'components/col': [] } })).toEqual(
            expect.arrayContaining([
                '路由 components/col 应以 / 开头',
                '路由 components/col 的示例列表为空',
            ]),
        )
        expect(validateRegistry({
            schemaVersion: 1,
            routes: { '/components/col': [{ key: '../outside.vue', source: 'docs/components/col.md' }] },
        })).toContain('路由 /components/col 的 key 非法：../outside.vue')
    })
})
