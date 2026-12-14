import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkListMarkers, scanListMarkers } from './check-list-markers.mjs'

const FIXTURES = join(import.meta.dirname, '..', '..', 'test', 'fixtures', 'list-markers')

describe('check-list-markers', () => {
    it('含 <li> 且声明 list-style: none 时通过', () => {
        const result = checkListMarkers(join(FIXTURES, 'pass'))
        expect(result.errors).toEqual([])
        expect(result.liFiles).toEqual(['ListPass.vue'])
    })

    it('含 <li> 但未复位列表样式时失败', () => {
        const result = checkListMarkers(join(FIXTURES, 'fail'))
        expect(result.errors.some((error) => error.includes('[marker-risk]'))).toBe(true)
    })

    it('as="li" 与字面 <li> 同等受检', () => {
        const result = checkListMarkers(join(FIXTURES, 'as-li'))
        expect(result.errors.some((error) => error.includes('[marker-risk]'))).toBe(true)
    })

    it('注释里的复位声明不算生效', () => {
        const result = checkListMarkers(join(FIXTURES, 'comment-reset'))
        expect(result.errors.some((error) => error.includes('[marker-risk]'))).toBe(true)
    })

    it('list-style-type: none 视为有效复位', () => {
        const result = checkListMarkers(join(FIXTURES, 'type-reset'))
        expect(result.errors).toEqual([])
    })

    it('行尾 // 注释里的复位不算声明', () => {
        const result = checkListMarkers(join(FIXTURES, 'line-comment-reset'))
        expect(result.errors.some((error) => error.includes('[marker-risk]'))).toBe(true)
    })

    it('HTML 注释里的 <li> 不计入受检面', () => {
        const result = scanListMarkers(join(FIXTURES, 'commented-li'))
        expect(result.liFiles).toEqual([])
    })

    it('不含 <li> 的文件不进受检面', () => {
        const result = scanListMarkers(join(FIXTURES, 'clean'))
        expect(result.liFiles).toEqual([])
        expect(result.componentFiles).toBe(1)
    })
})
