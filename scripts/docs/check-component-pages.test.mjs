import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { checkComponentPages } from './check-component-pages.mjs'

const tempDirs = []

function makeRoot() {
    const root = mkdtempSync(join(tmpdir(), 'caomei-component-pages-'))
    tempDirs.push(root)
    mkdirSync(join(root, 'docs/components'), { recursive: true })
    mkdirSync(join(root, 'docs/i18n/en-US/components'), { recursive: true })
    return root
}

const VALID_ZH = `# Alert\n\n## 基础用法\n\n<demo vue="../examples/alert/basic.vue" />\n\n## 无障碍\n\n内容\n\n## 移动端适配\n\n内容\n\n## 从 PrimeVue 迁移\n\n内容\n\n<ComponentApi name="alert" />\n`
const VALID_EN = `# Alert\n\n## Basic usage\n\n<demo vue="../examples/alert/basic.vue" />\n\n## Accessibility\n\nContent\n\n## Mobile\n\nContent\n\n## Migration from PrimeVue\n\nContent\n\n<ComponentApi name="alert" />\n`

function writePages(root, { zh = VALID_ZH, en = VALID_EN } = {}) {
    writeFileSync(join(root, 'docs/components/alert.md'), zh, 'utf8')
    writeFileSync(join(root, 'docs/i18n/en-US/components/alert.md'), en, 'utf8')
    writeFileSync(join(root, 'docs/components/index.md'), '# Components\n', 'utf8')
    writeFileSync(join(root, 'docs/i18n/en-US/components/index.md'), '# Components\n', 'utf8')
}

afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
        rmSync(dir, { recursive: true, force: true })
    }
})

describe('checkComponentPages', () => {
    it('合法组件页通过，非组件页不参与', () => {
        const root = makeRoot()
        writePages(root)
        expect(checkComponentPages(root)).toEqual([])
    })

    it('缺 API / 基础用法 / demo / Top 20 无障碍节时失败', () => {
        const root = makeRoot()
        writePages(root, { zh: '# Alert\n\n## 基础用法\n\n内容\n' })
        const issues = checkComponentPages(root)
        expect(issues.some((issue) => issue.includes('zh/alert: 缺少 API'))).toBe(true)
        expect(issues.some((issue) => issue.includes('zh/alert: 缺少 <demo>'))).toBe(true)
        expect(issues.some((issue) => issue.includes('zh/alert: Top 20 缺少无障碍节'))).toBe(true)
    })

    it('接受 无障碍与 SSR / Accessibility and SSR 变体', () => {
        const root = makeRoot()
        writePages(root, {
            zh: VALID_ZH.replace('## 无障碍', '## 无障碍与 SSR'),
            en: VALID_EN.replace('## Accessibility', '## Accessibility and SSR'),
        })
        expect(checkComponentPages(root)).toEqual([])
    })
})
