import { describe, expect, it } from 'vitest'
import { resolveModalZIndexStyles } from './modal-z-index'

const hooks = {
    content: '--caomei-demo-z-index',
    overlay: '--caomei-demo-overlay-z-index',
}

describe('resolveModalZIndexStyles', () => {
    it('内容取 zIndex、遮罩取 zIndex - 1', () => {
        expect(resolveModalZIndexStyles(1200, hooks)).toEqual({
            content: { '--caomei-demo-z-index': '1200' },
            overlay: { '--caomei-demo-overlay-z-index': '1199' },
        })
    })

    it('未提供时两层都不写内联属性', () => {
        expect(resolveModalZIndexStyles(undefined, hooks)).toEqual({
            content: undefined,
            overlay: undefined,
        })
    })

    it('非整数（含 NaN / Infinity）一律忽略', () => {
        for (const value of [Number.NaN, Number.POSITIVE_INFINITY, 1001.5]) {
            expect(resolveModalZIndexStyles(value, hooks)).toEqual({
                content: undefined,
                overlay: undefined,
            })
        }
    })

    it('负整数照常换算（由调用方决定是否合理）', () => {
        expect(resolveModalZIndexStyles(-1, hooks)).toEqual({
            content: { '--caomei-demo-z-index': '-1' },
            overlay: { '--caomei-demo-overlay-z-index': '-2' },
        })
    })
})
