#!/usr/bin/env node

/**
 * check-e2e-ci-coverage：E2E spec 的 CI 登记守卫。
 *
 * 背景：全量测试移交 CI 后，新增 `test/e2e/*.e2e.ts` 若未进入 PR 门禁清单，只会在周回归
 * 跑到，PR 阶段漏检（`overlay-layers.e2e.ts` 即为此类）。本守卫把每个 spec
 * 归入且只归入一类：
 *
 * 1. **PR 门禁**——`test.yml` 的 Interactive E2E 列表，或 PR 阶段执行的脚本
 *    （`test:e2e:geometry` / `test:e2e:cross-browser`）；
 * 2. **Gallery**——由 `playwright.gallery.config.ts` 承载、周回归 `test:e2e:gallery` 执行；
 * 3. **周回归全量**——显式登记在 `WEEKLY_ONLY_SPECS`，只在 `test:e2e` 全量中执行。
 *
 * 新 spec 未登记即失败；登记了但文件不存在、或同时出现在互斥分类中同样失败。
 * 受检面下界防止解析被静默收窄。
 *
 * 用法：
 *   node scripts/governance/check-e2e-ci-coverage.mjs [--root <dir>]
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getArgValue, isDirectExecution } from '../shared/cli.mjs'

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const E2E_DIR = 'test/e2e'
export const TEST_WORKFLOW = '.github/workflows/test.yml'
export const GALLERY_CONFIG = 'playwright.gallery.config.ts'
export const PACKAGE_FILE = 'package.json'

/** PR 阶段执行的脚本 → 其承载的 spec（脚本本身须被 test.yml 引用）。 */
export const PR_SCRIPT_SPECS = {
    'test:e2e:geometry': ['component-geometry.e2e.ts'],
    'test:e2e:cross-browser': ['cross-browser.e2e.ts'],
}

/** 由 gallery 配置承载的 spec；须与 `playwright.gallery.config.ts` 的 testMatch 一致。 */
export const GALLERY_SPECS = [
    'gallery.e2e.ts',
    'docs-theme-isolation.e2e.ts',
    'docs-prose-typography.e2e.ts',
    'docs-image-preview-zoom.e2e.ts',
]

/**
 * 仅由周回归全量 `test:e2e` 承载的 spec。
 *
 * PR 门禁只跑交互族（overlay / form / data-display）与定向几何 / 跨内核；其余 spec 由
 * 周回归跑全量。新增 spec 若希望进 PR 门禁，应加入 `test.yml` 的对应族列表；否则显式登记在此。
 */
export const WEEKLY_ONLY_SPECS = [
    'accordion-trigger-toggle.e2e.ts',
    'action-sheet-heights.e2e.ts',
    'alert-contrast.e2e.ts',
    'anchor.e2e.ts',
    'back-top.e2e.ts',
    'basic-layout-motion.e2e.ts',
    'button-line-height.e2e.ts',
    'collapsible.e2e.ts',
    'combobox.e2e.ts',
    'component-alignment.e2e.ts',
    'container-motion.e2e.ts',
    'content-stress.e2e.ts',
    'density.e2e.ts',
    'disabled-size.e2e.ts',
    'drag-sort.e2e.ts',
    'focus-and-motion.e2e.ts',
    'focus-visible-expansion.e2e.ts',
    'hit-target.e2e.ts',
    'host-prose-typography.e2e.ts',
    'keyboard-occlusion.e2e.ts',
    'list-notice-bar.e2e.ts',
    'menu-navigation.e2e.ts',
    'migration-features.e2e.ts',
    'mobile-perf.e2e.ts',
    'mobile-shell.e2e.ts',
    'motion-acceptance.e2e.ts',
    'nav-bar.e2e.ts',
    'navigation-motion.e2e.ts',
    'password-hit-target.e2e.ts',
    'pinch-zoom.e2e.ts',
    'preset-contrast.e2e.ts',
    'pull-refresh.e2e.ts',
    'responsive.e2e.ts',
    'rich-text-editor-overflow.e2e.ts',
    'safe-area-fixed.e2e.ts',
    'search-bar.e2e.ts',
    'splitter.e2e.ts',
    'stepper-narrow.e2e.ts',
    'sticky.e2e.ts',
    'swipe-action.e2e.ts',
    'tabs-indicator.e2e.ts',
    'tabs-list-overflow.e2e.ts',
    'virtual-list-grouped.e2e.ts',
    'virtual-list.e2e.ts',
    'watermark.e2e.ts',
]

/** 受检面下界（防解析被静默削弱后「零命中即通过」）。 */
export const MIN_SPECS = {
    total: 100,
    pr: 50,
    gallery: 4,
    weekly: 40,
}

export const ISSUE_CODES = {
    unclassified: 'unclassified',
    staleWeeklyOnly: 'stale-weekly-only',
    galleryAlsoPr: 'gallery-also-pr',
    missingSpec: 'missing-spec',
    galleryConfigMismatch: 'gallery-config-mismatch',
    prScriptUnwired: 'pr-script-unwired',
    prScriptMissing: 'pr-script-missing',
    scopeNarrowed: 'scope-narrowed',
}

/** 读取目录下的全部 E2E spec。 */
export function collectSpecs(root = REPO_ROOT) {
    return readdirSync(join(root, E2E_DIR))
        .filter((file) => file.endsWith('.e2e.ts'))
        .sort()
}

/** 从 `test.yml` 与 PR 脚本中收集 PR 门禁承载的 spec。 */
export function collectPrSpecs(workflow, scripts) {
    const issues = []
    const specs = new Set()
    for (const match of workflow.matchAll(/test\/e2e\/([\w.-]+\.e2e\.ts)/gu)) {
        specs.add(match[1])
    }
    for (const [script, scriptSpecs] of Object.entries(PR_SCRIPT_SPECS)) {
        if (!workflow.includes(`pnpm ${script}`)) {
            issues.push({
                code: ISSUE_CODES.prScriptUnwired,
                detail: `test.yml 未引用 PR 脚本 ${script}`,
            })
            continue
        }
        if (!scripts[script]) {
            issues.push({
                code: ISSUE_CODES.prScriptMissing,
                detail: `package.json 缺少 PR 脚本 ${script}`,
            })
            continue
        }
        for (const spec of scriptSpecs) {
            specs.add(spec)
        }
    }
    return { specs, issues }
}

/**
 * 分类并校验。
 *
 * @param {{
 *   allSpecs: string[],
 *   prSpecs: string[],
 *   gallerySpecs?: string[],
 *   weeklyOnlySpecs?: string[],
 *   galleryConfig?: string,
 * }} input
 */
export function classify({
    allSpecs,
    prSpecs,
    gallerySpecs = GALLERY_SPECS,
    weeklyOnlySpecs = WEEKLY_ONLY_SPECS,
    galleryConfig = '',
}) {
    const issues = []
    const all = new Set(allSpecs)
    const pr = new Set(prSpecs)
    const gallery = new Set(gallerySpecs)
    const weekly = new Set(weeklyOnlySpecs)

    for (const spec of all) {
        const buckets = [pr.has(spec), gallery.has(spec), weekly.has(spec)].filter(Boolean).length
        if (buckets === 0) {
            issues.push({
                code: ISSUE_CODES.unclassified,
                detail: `${spec} 未登记到 PR 门禁 / gallery / 周回归清单`,
            })
        }
    }
    for (const spec of weekly) {
        if (pr.has(spec) || gallery.has(spec)) {
            issues.push({
                code: ISSUE_CODES.staleWeeklyOnly,
                detail: `${spec} 已在 PR / gallery 承载，仍登记在 WEEKLY_ONLY_SPECS`,
            })
        }
        if (!all.has(spec)) {
            issues.push({
                code: ISSUE_CODES.missingSpec,
                detail: `WEEKLY_ONLY_SPECS 指向不存在的 spec：${spec}`,
            })
        }
    }
    for (const spec of gallery) {
        if (pr.has(spec)) {
            issues.push({
                code: ISSUE_CODES.galleryAlsoPr,
                detail: `${spec} 同时登记在 gallery 与 PR 门禁`,
            })
        }
        if (!all.has(spec)) {
            issues.push({
                code: ISSUE_CODES.missingSpec,
                detail: `GALLERY_SPECS 指向不存在的 spec：${spec}`,
            })
        }
        if (galleryConfig && !galleryConfig.includes(spec)) {
            issues.push({
                code: ISSUE_CODES.galleryConfigMismatch,
                detail: `${spec} 未出现在 ${GALLERY_CONFIG} 的 testMatch 中`,
            })
        }
    }
    for (const spec of pr) {
        if (!all.has(spec)) {
            issues.push({
                code: ISSUE_CODES.missingSpec,
                detail: `PR 门禁清单指向不存在的 spec：${spec}`,
            })
        }
    }

    if (all.size < MIN_SPECS.total) {
        issues.push({ code: ISSUE_CODES.scopeNarrowed, detail: `spec 总数 ${all.size} < ${MIN_SPECS.total}` })
    }
    if (pr.size < MIN_SPECS.pr) {
        issues.push({ code: ISSUE_CODES.scopeNarrowed, detail: `PR 承载 spec 数 ${pr.size} < ${MIN_SPECS.pr}` })
    }
    if (gallery.size < MIN_SPECS.gallery) {
        issues.push({ code: ISSUE_CODES.scopeNarrowed, detail: `gallery spec 数 ${gallery.size} < ${MIN_SPECS.gallery}` })
    }
    if (weekly.size < MIN_SPECS.weekly) {
        issues.push({ code: ISSUE_CODES.scopeNarrowed, detail: `周回归 spec 数 ${weekly.size} < ${MIN_SPECS.weekly}` })
    }

    return {
        issues,
        counts: {
            total: all.size,
            pr: pr.size,
            gallery: gallery.size,
            weekly: weekly.size,
        },
    }
}

/** 检查仓库。 */
export function checkRepository(root = REPO_ROOT) {
    const workflowPath = join(root, TEST_WORKFLOW)
    const packagePath = join(root, PACKAGE_FILE)
    const galleryPath = join(root, GALLERY_CONFIG)
    const missingFiles = [workflowPath, packagePath, galleryPath].filter((file) => !existsSync(file))
    if (missingFiles.length) {
        return {
            issues: missingFiles.map((file) => ({
                code: ISSUE_CODES.missingSpec,
                detail: `缺少文件 ${file}`,
            })),
            counts: { total: 0, pr: 0, gallery: 0, weekly: 0 },
        }
    }

    const workflow = readFileSync(workflowPath, 'utf8')
    const scripts = JSON.parse(readFileSync(packagePath, 'utf8')).scripts ?? {}
    const galleryConfig = readFileSync(galleryPath, 'utf8')
    const { specs: prSpecs, issues: prIssues } = collectPrSpecs(workflow, scripts)
    const result = classify({
        allSpecs: collectSpecs(root),
        prSpecs: [...prSpecs],
        galleryConfig,
    })
    return {
        issues: [...prIssues, ...result.issues],
        counts: result.counts,
    }
}

if (isDirectExecution(import.meta.url)) {
    const root = getArgValue(process.argv.slice(2), '--root') ?? REPO_ROOT
    const { issues, counts } = checkRepository(root)
    if (issues.length) {
        for (const issue of issues) {
            console.error(`[check-e2e-ci-coverage][${issue.code}] ${issue.detail}`)
        }
        console.error(`[check-e2e-ci-coverage] ${issues.length} 处问题（spec 总数 ${counts.total}）`)
        process.exit(1)
    }
    console.info(`[check-e2e-ci-coverage] OK：${counts.total} 个 spec（PR ${counts.pr} / gallery ${counts.gallery} / 周回归 ${counts.weekly}）`)
}
