import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * 必需边框对比度契约。
 *
 * 背景：`--caomei-color-border` 是装饰色（默认主题对白底约 1.24:1），`--caomei-color-control-border`
 * 是控件边界色（约 3.4:1）。以下 8 处是**控件边界或状态载体**，不得回退到装饰色；其余装饰性边框
 * 保持 `color-border`，不做全局替换（影响面见治理记录《默认边框对比度 3:1 方案》）。
 *
 * happy-dom 不算 scoped CSS / 布局，故这里守**声明层**；真实计算样式与像素由定向断言和视觉基线承担。
 */

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

interface RequiredBorder {
    file: string
    expected: string
    reason: string
}

const REQUIRED_BORDERS: readonly RequiredBorder[] = [
    {
        file: 'src/components/picker/picker.vue',
        expected: 'border: 1px solid var(--caomei-picker-border, var(--caomei-color-control-border));',
        reason: 'Picker 是公开表单控件外壳，边框是白底上的唯一轮廓',
    },
    {
        file: 'src/components/rating/rating.vue',
        expected: 'color: var(--caomei-rating-empty-color, var(--caomei-color-control-border));',
        reason: '空星底色承载评分状态',
    },
    {
        file: 'src/components/carousel/carousel.vue',
        expected: 'background: var(--caomei-color-control-border);',
        reason: '未选中指示点承载页数与当前位置',
    },
    {
        file: 'src/components/back-top/back-top.vue',
        expected: 'border: 1px solid var(--caomei-back-top-border, var(--caomei-color-control-border));',
        reason: '自绘按钮的边框是唯一轮廓',
    },
    {
        file: 'src/components/pinch-zoom/pinch-zoom.vue',
        expected: 'border: 1px solid var(--caomei-color-control-border);',
        reason: '自绘按钮的边框是唯一轮廓',
    },
    {
        file: 'src/components/drag-sort/drag-sort.vue',
        expected: 'border: 1px solid var(--caomei-color-control-border);',
        reason: '自绘按钮的边框是唯一轮廓',
    },
    {
        file: 'src/components/transfer/transfer.vue',
        expected: 'border: 1px solid var(--caomei-color-control-border);',
        reason: '穿梭操作按钮的边框是唯一轮廓',
    },
    {
        file: 'src/components/splitter/splitter-resize-handle.vue',
        expected: 'background: var(--caomei-splitter-handle-bg, var(--caomei-color-control-border));',
        reason: '拖拽把手是交互落点，3px 线是可见边界',
    },
] as const

/** 装饰性声明必须保持 `color-border`，防止未来做全局替换。 */
const DECORATIVE_BORDERS: readonly RequiredBorder[] = [
    {
        file: 'src/components/drag-sort/drag-sort.vue',
        expected: 'border: 1px dashed var(--caomei-color-border);',
        reason: '拖拽占位框是装饰边界',
    },
    {
        file: 'src/components/transfer/transfer.vue',
        expected: 'border-bottom: 1px solid var(--caomei-color-border);',
        reason: '穿梭列表分隔线是装饰边界',
    },
] as const

function read(file: string): string {
    return readFileSync(join(REPO_ROOT, file), 'utf8')
}

describe('必需边框对比度契约', () => {
    it('8 处必需边界使用 control-border', () => {
        for (const { file, expected, reason } of REQUIRED_BORDERS) {
            expect(read(file), `${file}：${reason}`).toContain(expected)
        }
    })

    it('装饰性边框保持 color-border', () => {
        for (const { file, expected, reason } of DECORATIVE_BORDERS) {
            expect(read(file), `${file}：${reason}`).toContain(expected)
        }
    })
})
