import { describe, expect, it } from 'vitest'
import {
    GALLERY_SPECS,
    ISSUE_CODES,
    MIN_SPECS,
    REPO_ROOT,
    WEEKLY_ONLY_SPECS,
    checkRepository,
    classify,
    collectPrSpecs,
} from './check-e2e-ci-coverage.mjs'

const workflow = `
run: >-
  pnpm exec playwright test
  test/e2e/alpha.e2e.ts
  --project=desktop
run: pnpm test:e2e:geometry
run: pnpm test:e2e:cross-browser
`
const scripts = {
    'test:e2e:geometry': 'playwright test test/e2e/component-geometry.e2e.ts --project=desktop',
    'test:e2e:cross-browser': 'playwright test --config playwright.cross-browser.config.ts',
}

describe('collectPrSpecs', () => {
    it('收集 test.yml 列表与 PR 脚本承载的 spec', () => {
        const { specs, issues } = collectPrSpecs(workflow, scripts)
        expect(issues).toEqual([])
        expect([...specs].sort()).toEqual([
            'alpha.e2e.ts',
            'component-geometry.e2e.ts',
            'cross-browser.e2e.ts',
        ])
    })

    it('PR 脚本未接线或缺失时报告', () => {
        const unwired = collectPrSpecs('run: pnpm test:e2e:geometry', scripts)
        expect(unwired.issues.map((issue) => issue.code)).toContain(ISSUE_CODES.prScriptUnwired)
        const missing = collectPrSpecs(workflow, {})
        expect(missing.issues.map((issue) => issue.code)).toContain(ISSUE_CODES.prScriptMissing)
    })
})

describe('classify', () => {
    const allSpecs = [
        'alpha.e2e.ts',
        'component-geometry.e2e.ts',
        'cross-browser.e2e.ts',
        ...GALLERY_SPECS,
        ...WEEKLY_ONLY_SPECS,
    ]

    it('完整分类时无问题（忽略下界）', () => {
        const result = classify({
            allSpecs,
            prSpecs: ['alpha.e2e.ts', 'component-geometry.e2e.ts', 'cross-browser.e2e.ts'],
            galleryConfig: GALLERY_SPECS.join(' '),
        })
        expect(result.issues.filter((issue) => issue.code !== ISSUE_CODES.scopeNarrowed)).toEqual([])
    })

    it('未登记的新 spec 被判失败', () => {
        const result = classify({
            allSpecs: [...allSpecs, 'new.e2e.ts'],
            prSpecs: ['alpha.e2e.ts', 'component-geometry.e2e.ts', 'cross-browser.e2e.ts'],
            galleryConfig: GALLERY_SPECS.join(' '),
        })
        expect(result.issues).toContainEqual({
            code: ISSUE_CODES.unclassified,
            detail: 'new.e2e.ts 未登记到 PR 门禁 / gallery / 周回归清单',
        })
    })

    it('周回归清单与 PR 重复、或指向不存在的 spec 时报告', () => {
        const result = classify({
            allSpecs,
            prSpecs: ['alpha.e2e.ts', 'component-geometry.e2e.ts', 'cross-browser.e2e.ts'],
            galleryConfig: GALLERY_SPECS.join(' '),
            weeklyOnlySpecs: [...WEEKLY_ONLY_SPECS, 'alpha.e2e.ts', 'ghost.e2e.ts'],
        })
        const codes = result.issues.map((issue) => issue.code)
        expect(codes).toContain(ISSUE_CODES.staleWeeklyOnly)
        expect(codes).toContain(ISSUE_CODES.missingSpec)
    })

    it('gallery 配置未包含登记项时报告', () => {
        const result = classify({
            allSpecs,
            prSpecs: ['alpha.e2e.ts', 'component-geometry.e2e.ts', 'cross-browser.e2e.ts'],
            galleryConfig: 'testMatch: nothing',
        })
        expect(result.issues.map((issue) => issue.code)).toContain(ISSUE_CODES.galleryConfigMismatch)
    })
})

describe('当前仓库', () => {
    it('所有 spec 均已分类且受检面不低于下界', () => {
        const { issues, counts } = checkRepository(REPO_ROOT)
        expect(issues).toEqual([])
        expect(counts.total).toBeGreaterThanOrEqual(MIN_SPECS.total)
        expect(counts.pr).toBeGreaterThanOrEqual(MIN_SPECS.pr)
        expect(counts.gallery).toBeGreaterThanOrEqual(MIN_SPECS.gallery)
        expect(counts.weekly).toBeGreaterThanOrEqual(MIN_SPECS.weekly)
    })
})
