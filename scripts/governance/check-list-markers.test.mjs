import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkListMarkers, scanListMarkers, stripComments } from './check-list-markers.mjs'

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

    it('单遍扫描剥离注释，保留协议 // 并覆盖嵌套 / 未闭合边界', () => {
        expect(stripComments('a<!-- x -->b/* y */c// z\nd')).toBe('abc\nd')
        expect(stripComments('https://example.com/a<!--x-->b')).toBe('https://example.com/ab')
        // 与旧三段正则替换的可判别边界：嵌套时按首个分隔符消费
        expect(stripComments('/* <!-- */ <li> -->')).toBe(' <li> -->')
        expect(stripComments('/* //\n<li>')).toBe('/* //\n<li>')
        expect(stripComments('/<!--x-->* a */')).toBe('/* a */')
        // 未闭合注释 / 行尾无换行
        expect(stripComments('a/*open')).toBe('a/*open')
        expect(stripComments('a<!--open')).toBe('a<!--open')
        expect(stripComments('a//tail')).toBe('a')
        expect(stripComments('a//tail\n')).toBe('a\n')
    })

    it('不含 <li> 的文件不进受检面', () => {
        const result = scanListMarkers(join(FIXTURES, 'clean'))
        expect(result.liFiles).toEqual([])
        expect(result.componentFiles).toBe(1)
    })
})
