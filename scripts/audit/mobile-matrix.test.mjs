import { describe, expect, it } from 'vitest'
import { isScreenReaderOnly, resolveRunPlan, splitList } from './mobile-matrix.mjs'

const box = (className, width, height) => ({ className, clientWidth: width, clientHeight: height })

describe('mobile-matrix resolveRunPlan', () => {
    it('默认使用 320 / 390 / 768 与移动端 9 个成员', () => {
        const plan = resolveRunPlan([])
        expect(plan.base).toBe('http://localhost:5206')
        expect(plan.widths).toEqual([320, 390, 768])
        expect(plan.components).toHaveLength(9)
        expect(plan.components).toContain('tabbar')
    })

    it('解析 --widths 与 --components 并保留 base', () => {
        const plan = resolveRunPlan(['http://localhost:5207', '--widths=360,375,414,1024', '--components=nav-bar, tabbar,'])
        expect(plan.base).toBe('http://localhost:5207')
        expect(plan.widths).toEqual([360, 375, 414, 1024])
        expect(plan.components).toEqual(['nav-bar', 'tabbar'])
    })

    it('空 --components 报错（避免零检查假绿）', () => {
        expect(() => resolveRunPlan(['--components=,'])).toThrow(/--components 为空/)
    })

    it('空 --widths 报错（避免零检查假绿）', () => {
        expect(() => resolveRunPlan(['--widths=,'])).toThrow(/--widths 为空/)
    })

    it('非法宽度报错并可读', () => {
        expect(() => resolveRunPlan(['--widths=abc'])).toThrow(/--widths 含非法宽度/)
        expect(() => resolveRunPlan(['--widths=0'])).toThrow(/--widths 含非法宽度/)
        expect(() => resolveRunPlan(['--widths=-1'])).toThrow(/--widths 含非法宽度/)
    })

    it('splitList 丢弃空项', () => {
        expect(splitList(' a , ,b ')).toEqual(['a', 'b'])
    })
})

describe('mobile-matrix isScreenReaderOnly', () => {
    it('视觉隐藏类名 + 1×1 盒判为 sr-only', () => {
        expect(isScreenReaderOnly(box('caomei-notification-panel__visually-hidden', 1, 1), {})).toBe(true)
        expect(isScreenReaderOnly(box('caomei-x--sr-only', 1, 1), {})).toBe(true)
    })

    it('视觉隐藏类名 + clip-path 判为 sr-only', () => {
        expect(isScreenReaderOnly(box('visually-hidden', 70, 1), { clipPath: 'inset(50%)' })).toBe(true)
    })

    it('1×1 但类名不是视觉隐藏时不算 sr-only（真实 1px 裁切仍报）', () => {
        expect(isScreenReaderOnly(box('caomei-progress-bar__track', 1, 1), {})).toBe(false)
    })

    it('类名含 visually-hidden 片段但不是该语义时不算 sr-only', () => {
        expect(isScreenReaderOnly(box('not-visually-hidden', 1, 1), {})).toBe(false)
    })
})
