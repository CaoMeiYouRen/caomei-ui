#!/usr/bin/env node

/**
 * check-component-pages：组件页合同守卫。
 *
 * 判定（中 / 英组件页）：
 * 1. 非组件页（index / showcase / composables / icons / locale）不参与；
 * 2. 每个组件页必须有 API（`<ComponentApi>` 或 `## API`）、基础用法（`## 基础用法` / `## Basic usage`）
 *    与至少一个 `<demo>`；
 * 3. Top 20 组件额外要求无障碍、移动端适配；迁移节按 `MIGRATION_EXEMPT` 登记例外
 *    （非 PrimeVue 组件不强行造迁移节）。
 *
 * 用法：
 *   node scripts/docs/check-component-pages.mjs
 *   node scripts/docs/check-component-pages.mjs --root <dir>
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDirectExecution } from '../shared/cli.mjs'

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

export const NON_COMPONENT_PAGES = new Set(['index', 'showcase', 'composables', 'icons', 'locale'])

/** Top 20 组件（文档前门合同实测名单）。 */
export const TOP_COMPONENTS = [
    'button',
    'input',
    'select',
    'dialog',
    'data-table',
    'toast',
    'tabs',
    'card',
    'date-picker',
    'checkbox',
    'radio-group',
    'switch',
    'textarea',
    'tooltip',
    'popover',
    'drawer',
    'menu',
    'tag',
    'alert',
    'skeleton',
]

/** 非 PrimeVue 组件：不要求迁移节。 */
export const MIGRATION_EXEMPT = new Set(['action-sheet', 'virtual-list'])

const HEADINGS = {
    zh: {
        api: /(?:<ComponentApi\b|^## API\s*$)/m,
        basic: /^## 基础用法\s*$/m,
        demo: /<demo\b/,
        a11y: /^## 无障碍(?:与 SSR)?\s*$/m,
        mobile: /^## 移动端适配\s*$/m,
        migration: /^## 从 PrimeVue 迁移\s*$/m,
    },
    en: {
        api: /(?:<ComponentApi\b|^## API\s*$)/m,
        basic: /^## Basic usage\s*$/m,
        demo: /<demo\b/,
        a11y: /^## Accessibility(?: and SSR)?\s*$/m,
        mobile: /^## Mobile\s*$/m,
        migration: /^## Migration from PrimeVue\s*$/m,
    },
}

function pageFiles(dir) {
    return existsSync(dir)
        ? readdirSync(dir).filter((file) => file.endsWith('.md')).map((file) => file.slice(0, -3)).sort()
        : []
}

/**
 * 检查组件页；返回问题列表。
 *
 * @param {string} root 仓库根
 * @returns {string[]}
 */
export function checkComponentPages(root = projectRoot) {
    const issues = []
    const surfaces = [
        { lang: 'zh', dir: join(root, 'docs/components') },
        { lang: 'en', dir: join(root, 'docs/i18n/en-US/components') },
    ]
    for (const { lang, dir } of surfaces) {
        const pages = pageFiles(dir)
        if (pages.length === 0) {
            issues.push(`${lang}: 组件页目录为空或不存在`)
            continue
        }
        const rules = HEADINGS[lang]
        for (const page of pages) {
            if (NON_COMPONENT_PAGES.has(page)) {
                continue
            }
            const content = readFileSync(join(dir, `${page}.md`), 'utf8')
            if (!rules.api.test(content)) {
                issues.push(`${lang}/${page}: 缺少 API（<ComponentApi> 或 ## API）`)
            }
            if (!rules.basic.test(content)) {
                issues.push(`${lang}/${page}: 缺少基础用法节`)
            }
            if (!rules.demo.test(content)) {
                issues.push(`${lang}/${page}: 缺少 <demo> 示例`)
            }
            if (!TOP_COMPONENTS.includes(page)) {
                continue
            }
            if (!rules.a11y.test(content)) {
                issues.push(`${lang}/${page}: Top 20 缺少无障碍节`)
            }
            if (!rules.mobile.test(content)) {
                issues.push(`${lang}/${page}: Top 20 缺少移动端适配节`)
            }
            if (!MIGRATION_EXEMPT.has(page) && !rules.migration.test(content)) {
                issues.push(`${lang}/${page}: Top 20 缺少迁移节`)
            }
        }
    }
    return issues
}

export function main(argv = process.argv.slice(2)) {
    const rootIndex = argv.indexOf('--root')
    const root = rootIndex >= 0 && argv[rootIndex + 1] ? resolve(argv[rootIndex + 1]) : projectRoot
    const issues = checkComponentPages(root)
    if (issues.length === 0) {
        console.info('[check-component-pages] OK：组件页 API / 基础用法 / demo / Top 20 节齐全')
        return 0
    }
    for (const issue of issues) {
        console.error(`[check-component-pages] ${issue}`)
    }
    console.error(`[check-component-pages] ${issues.length} 处问题`)
    return 1
}

if (isDirectExecution(import.meta.url)) {
    process.exitCode = main()
}
