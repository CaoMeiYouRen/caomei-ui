import { describe, expect, it } from 'vitest'
import { createOptionalKernelError } from './optional-kernel'

describe('可选内核加载工具', () => {
    it('错误文案包含组件名、包名与安装命令', () => {
        const error = createOptionalKernelError({
            component: 'CaomeiChart',
            packageName: 'vue-echarts',
            installCommand: 'pnpm add vue-echarts echarts',
        })

        expect(error.message).toContain('CaomeiChart')
        expect(error.message).toContain('vue-echarts')
        expect(error.message).toContain('pnpm add vue-echarts echarts')
        expect(error.message).toContain('kernel prop')
    })

    it('保留原始错误信息', () => {
        const error = createOptionalKernelError({
            component: 'CaomeiChart',
            packageName: 'vue-echarts',
            installCommand: 'pnpm add vue-echarts echarts',
            cause: new Error('module not found'),
        })
        expect(error.message).toContain('module not found')
    })
})
