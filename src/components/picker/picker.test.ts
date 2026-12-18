import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { WHEEL_SETTLE_MS, WHEEL_STEP_RESET_MS } from '../_shared/use-wheel-column'
import type { PickerColumn } from './types'
import { CaomeiPicker } from './index'

/**
 * 滚轮选择器契约：单列 / 多列、`v-model`、循环、吸附（动量收敛）、边界与键盘。
 *
 * happy-dom 没有布局：行高走 `itemHeight` 兜底（默认 36），滚动吸附通过「写 `scrollTop` +
 * 派发 scroll + 推进计时器」断言，等价于真实浏览器里动量停止后的落点判定。
 */

const COLUMNS: PickerColumn[] = [
    {
        label: '省份',
        options: [
            { label: '浙江', value: 'zj' },
            { label: '江苏', value: 'js' },
            { label: '广东', value: 'gd' },
        ],
    },
    {
        label: '城市',
        options: [
            { label: '杭州', value: 'hz' },
            { label: '南京', value: 'nj' },
        ],
    },
]

const mountedWrappers: { unmount: () => void }[] = []

beforeEach(() => {
    vi.useFakeTimers()
})

afterEach(() => {
    vi.useRealTimers()
    for (const wrapper of mountedWrappers.splice(0)) {
        wrapper.unmount()
    }
    document.body.innerHTML = ''
})

function columnWithOptions(count: number, label = '选项'): PickerColumn {
    return {
        label,
        options: Array.from({ length: count }, (_, index) => ({
            label: `${label}${index + 1}`,
            value: `${label}-${index + 1}`,
        })),
    }
}

async function settle(): Promise<void> {
    await nextTick()
    await nextTick()
}

function mountPicker(options: {
    columns?: PickerColumn[]
    initial?: (string | number)[]
    loop?: boolean
    disabled?: boolean
    readonly?: boolean
    label?: string
    attrs?: Record<string, string>
    visibleCount?: number
    minVisibleCount?: number
    maxVisibleCount?: number
} = {}) {
    const model = ref<(string | number)[]>(options.initial ?? [])
    const Host = defineComponent({
        setup: () => () => h(CaomeiPicker, {
            ...options.attrs,
            columns: options.columns ?? COLUMNS,
            modelValue: model.value,
            loop: options.loop ?? false,
            disabled: options.disabled ?? false,
            readonly: options.readonly ?? false,
            visibleCount: options.visibleCount,
            minVisibleCount: options.minVisibleCount,
            maxVisibleCount: options.maxVisibleCount,
            label: 'label' in options ? options.label : '地区选择',
            'onUpdate:modelValue': (value: (string | number)[]) => {
                model.value = value
            },
        }),
    })
    const wrapper = mount(Host, { attachTo: document.body })
    mountedWrappers.push(wrapper)
    return {
        wrapper,
        model,
        columns: () => wrapper.findAll('.caomei-picker__column'),
        optionsIn: (index: number) => wrapper.findAll('.caomei-picker__column')[index].findAll('.caomei-picker__option'),
    }
}

describe('CaomeiPicker 渲染与模型', () => {
    it('单列与多列分别渲染对应数量的滚轮列与选项', async () => {
        const single = mountPicker({ columns: [COLUMNS[0]] })
        await settle()
        expect(single.columns()).toHaveLength(1)
        expect(single.optionsIn(0)).toHaveLength(3)

        const multiple = mountPicker()
        await settle()
        expect(multiple.columns()).toHaveLength(2)
        expect(multiple.optionsIn(1)).toHaveLength(2)
    })

    it('默认自动行数：最大 3 个选项时可见 3 行（列高 108px、上下各留 36px）', async () => {
        const { columns } = mountPicker()
        await settle()
        const column = columns()[0].element as HTMLElement
        expect(column.style.height).toBe('108px')
        expect(column.style.paddingBlock).toBe('36px')
    })

    it('visibleCount 固定覆盖列高与上下留白', async () => {
        const { columns } = mountPicker({ visibleCount: 5 })
        await settle()
        const column = columns()[0].element as HTMLElement
        expect(column.style.height).toBe('180px')
        expect(column.style.paddingBlock).toBe('72px')
    })

    it('自动行数随最大选项数扩展并在 7 行封顶', async () => {
        const four = mountPicker({ columns: [columnWithOptions(4)] })
        await settle()
        const fourColumn = four.columns()[0].element as HTMLElement
        expect(fourColumn.style.height).toBe('144px')
        expect(fourColumn.style.paddingBlock).toBe('54px')

        const eight = mountPicker({ columns: [columnWithOptions(8)] })
        await settle()
        const eightColumn = eight.columns()[0].element as HTMLElement
        expect(eightColumn.style.height).toBe('252px')
        expect(eightColumn.style.paddingBlock).toBe('108px')
    })

    it('多列按最大选项数统一自动行数', async () => {
        const { columns } = mountPicker({ columns: [columnWithOptions(2, '短列'), columnWithOptions(9, '长列')] })
        await settle()
        for (const column of columns()) {
            const element = column.element as HTMLElement
            expect(element.style.height).toBe('252px')
            expect(element.style.paddingBlock).toBe('108px')
        }
    })

    it('minVisibleCount / maxVisibleCount 约束自动范围', async () => {
        const raised = mountPicker({ columns: [columnWithOptions(3)], minVisibleCount: 5, maxVisibleCount: 7 })
        await settle()
        const raisedColumn = raised.columns()[0].element as HTMLElement
        expect(raisedColumn.style.height).toBe('180px')
        expect(raisedColumn.style.paddingBlock).toBe('72px')

        const capped = mountPicker({ columns: [columnWithOptions(8)], minVisibleCount: 3, maxVisibleCount: 5 })
        await settle()
        const cappedColumn = capped.columns()[0].element as HTMLElement
        expect(cappedColumn.style.height).toBe('180px')
        expect(cappedColumn.style.paddingBlock).toBe('72px')
    })

    it('非法上下限回退默认，max 小于 min 时按 min 收口', async () => {
        const fallback = mountPicker({ columns: [columnWithOptions(8)], minVisibleCount: 0, maxVisibleCount: Number.NaN })
        await settle()
        const fallbackColumn = fallback.columns()[0].element as HTMLElement
        expect(fallbackColumn.style.height).toBe('252px')
        expect(fallbackColumn.style.paddingBlock).toBe('108px')

        const inverted = mountPicker({ columns: [columnWithOptions(2)], minVisibleCount: 5, maxVisibleCount: 4 })
        await settle()
        const invertedColumn = inverted.columns()[0].element as HTMLElement
        expect(invertedColumn.style.height).toBe('180px')
        expect(invertedColumn.style.paddingBlock).toBe('72px')
    })

    it('显式 visibleCount 优先于 minVisibleCount / maxVisibleCount', async () => {
        const { columns } = mountPicker({
            columns: [columnWithOptions(2)],
            visibleCount: 4,
            minVisibleCount: 5,
            maxVisibleCount: 7,
        })
        await settle()
        const column = columns()[0].element as HTMLElement
        expect(column.style.height).toBe('144px')
        expect(column.style.paddingBlock).toBe('54px')
    })

    it('显式 visibleCount 非正或非有限时按未传处理进入自动模式', async () => {
        for (const invalid of [0, -2, Number.NaN, Number.POSITIVE_INFINITY]) {
            const { columns } = mountPicker({ columns: [columnWithOptions(8)], visibleCount: invalid })
            await settle()
            const column = columns()[0].element as HTMLElement
            expect(column.style.height, `visibleCount=${invalid} 应回退自动 7 行`).toBe('252px')
            expect(column.style.paddingBlock).toBe('108px')
        }
    })

    it('首项在模型为空时即为选中态（隐式默认不写入模型）', async () => {
        const { model, optionsIn } = mountPicker()
        await settle()

        expect(model.value).toEqual([])
        expect(optionsIn(0)[0].attributes('aria-selected')).toBe('true')
        expect(optionsIn(0)[1].attributes('aria-selected')).toBe('false')
    })

    it('点击某列选项只更新该列，其余列保持原值', async () => {
        const { model, optionsIn } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        await optionsIn(1)[1].trigger('click')
        await settle()

        expect(model.value).toEqual(['zj', 'nj'])
    })

    it('容器带可访问名与 group 角色', async () => {
        const { wrapper } = mountPicker()
        await settle()
        const group = wrapper.find('.caomei-picker')
        expect(group.attributes('role')).toBe('group')
        expect(group.attributes('aria-label')).toBe('地区选择')
    })

    it('透传 aria-label 不被覆盖，显式 label 优先', async () => {
        const forwarded = mountPicker({ label: undefined, attrs: { 'aria-label': '外部名称', 'data-testid': 'picker-root' } })
        await settle()
        const root = forwarded.wrapper.find('.caomei-picker')
        expect(root.attributes('aria-label')).toBe('外部名称')
        expect(root.attributes('data-testid'), '其余透传属性不受可访问名接线影响').toBe('picker-root')

        const explicit = mountPicker({ attrs: { 'aria-label': '外部名称' } })
        await settle()
        expect(explicit.wrapper.find('.caomei-picker').attributes('aria-label')).toBe('地区选择')
    })
})

describe('CaomeiPicker 键盘与循环', () => {
    it('方向键在列内移动并回写模型', async () => {
        const { model, columns } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        await columns()[0].trigger('keydown', { key: 'ArrowDown' })
        await settle()
        expect(model.value[0]).toBe('js')

        await columns()[0].trigger('keydown', { key: 'ArrowUp' })
        await settle()
        expect(model.value[0]).toBe('zj')
    })

    it('未开启 loop 时在边界停住', async () => {
        const { model, columns } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        await columns()[0].trigger('keydown', { key: 'ArrowUp' })
        await settle()
        expect(model.value[0], '首项再上移仍为首项').toBe('zj')

        model.value = ['gd', 'hz']
        await settle()
        await columns()[0].trigger('keydown', { key: 'ArrowDown' })
        await settle()
        expect(model.value[0], '末项再下移仍为末项').toBe('gd')
    })

    it('开启 loop 时首尾相接', async () => {
        const { model, columns } = mountPicker({ initial: ['zj', 'hz'], loop: true })
        await settle()

        await columns()[0].trigger('keydown', { key: 'ArrowUp' })
        await settle()
        expect(model.value[0], '首项上移回绕到末项').toBe('gd')

        await columns()[0].trigger('keydown', { key: 'ArrowDown' })
        await settle()
        expect(model.value[0], '末项下移回绕到首项').toBe('zj')
    })

    it('Home / End 跳到首末项', async () => {
        const { model, columns } = mountPicker({ initial: ['js', 'hz'] })
        await settle()

        await columns()[0].trigger('keydown', { key: 'End' })
        await settle()
        expect(model.value[0]).toBe('gd')

        await columns()[0].trigger('keydown', { key: 'Home' })
        await settle()
        expect(model.value[0]).toBe('zj')
    })
})

describe('CaomeiPicker 滚轮步进', () => {
    it('滚轮一格只前进一项，不跳过中间项', async () => {
        const { model, columns } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        await columns()[0].trigger('wheel', { deltaY: 100 })
        await settle()

        expect(model.value[0]).toBe('js')
    })

    it('连续两格推进两项', async () => {
        const { model, columns } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        await columns()[0].trigger('wheel', { deltaY: 100 })
        await columns()[0].trigger('wheel', { deltaY: 100 })
        await settle()

        expect(model.value[0]).toBe('gd')
    })

    it('触控板小增量累积到阈值后只推进一项', async () => {
        const { model, columns } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        await columns()[0].trigger('wheel', { deltaY: 15 })
        await columns()[0].trigger('wheel', { deltaY: 15 })
        await settle()
        expect(model.value[0], '未达阈值不应推进').toBe('zj')

        await columns()[0].trigger('wheel', { deltaY: 15 })
        await settle()
        expect(model.value[0]).toBe('js')
    })

    it('超过重置窗口后增量重新计步', async () => {
        const { model, columns } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        await columns()[0].trigger('wheel', { deltaY: 15 })
        vi.advanceTimersByTime(WHEEL_STEP_RESET_MS + 10)
        await columns()[0].trigger('wheel', { deltaY: 15 })
        await settle()

        expect(model.value[0], '两次小增量分属不同窗口，累计不足以推进').toBe('zj')
    })

    it('loop 开启时滚轮在末项回绕到首项', async () => {
        const { model, columns } = mountPicker({ initial: ['gd', 'hz'], loop: true })
        await settle()

        // 末项居中时已处于 maxScrollTop：loop 必须在边界放行之前回绕
        const column = columns()[0].element
        Object.defineProperty(column, 'scrollHeight', { configurable: true, value: 180 })
        Object.defineProperty(column, 'clientHeight', { configurable: true, value: 108 })
        Object.defineProperty(column, 'scrollTop', { configurable: true, writable: true, value: 72 })

        await columns()[0].trigger('wheel', { deltaY: 100 })
        await settle()

        expect(model.value[0]).toBe('zj')
    })

    it('行模式的滚轮增量按像素归一（Firefox 一行也能前进一项）', async () => {
        const { model, columns } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        await columns()[0].trigger('wheel', { deltaY: 3, deltaMode: 1 })
        await settle()

        expect(model.value[0]).toBe('js')
    })

    it('到达边界后继续朝外滚不拦截页面滚动', async () => {
        const { columns } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        const column = columns()[0].element
        Object.defineProperty(column, 'scrollHeight', { configurable: true, value: 180 })
        Object.defineProperty(column, 'clientHeight', { configurable: true, value: 108 })
        Object.defineProperty(column, 'scrollTop', { configurable: true, writable: true, value: 0 })

        const event = new WheelEvent('wheel', { deltaY: -100, cancelable: true })
        column.dispatchEvent(event)

        expect(event.defaultPrevented).toBe(false)
    })

    it('ctrl + 滚轮（缩放）与横向手势不推进', async () => {
        const { model, columns } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        await columns()[0].trigger('wheel', { deltaY: 100, ctrlKey: true })
        await columns()[0].trigger('wheel', { deltaY: 0, deltaX: 100 })
        await settle()

        expect(model.value[0]).toBe('zj')
    })

    it('父级夹取模型后列心重新对齐到最终值', async () => {
        const model = ref<(string | number)[]>(['zj', 'hz'])
        const Host = defineComponent({
            setup: () => () => h(CaomeiPicker, {
                columns: COLUMNS,
                modelValue: model.value,
                'onUpdate:modelValue': () => {
                    // 模拟时间轮的 min/max 夹取：越界落点被拉回中间项
                    model.value = ['js', 'hz']
                },
            }),
        })
        const wrapper = mount(Host, { attachTo: document.body })
        mountedWrappers.push(wrapper)
        await settle()

        await wrapper.findAll('.caomei-picker__column')[0].trigger('wheel', { deltaY: 100 })
        await settle()

        expect(model.value[0]).toBe('js')
        expect(wrapper.findAll('.caomei-picker__column')[0].element.scrollTop).toBe(36)
    })

    it('disabled / readonly 时滚轮不推进', async () => {
        for (const flag of ['disabled', 'readonly'] as const) {
            const { model, columns } = mountPicker({ initial: ['zj', 'hz'], [flag]: true })
            await settle()

            await columns()[0].trigger('wheel', { deltaY: 100 })
            await settle()

            expect(model.value, `${flag} 状态不写回`).toEqual(['zj', 'hz'])
        }
    })
})

describe('CaomeiPicker 吸附与禁用', () => {
    it('滚动停止后吸附到最近项（动量收敛到四舍五入的落点）', async () => {
        const { model, columns } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        // 越过挂载期的程序化对齐忽略窗口（200ms）
        vi.advanceTimersByTime(210)
        const column = columns()[0].element
        // 行高 36：滚过 2 行多一点 → 最近项是第 2 项（下标 2）
        Object.defineProperty(column, 'scrollTop', { configurable: true, writable: true, value: 2 * 36 + 10 })
        await columns()[0].trigger('scroll')
        vi.advanceTimersByTime(WHEEL_SETTLE_MS + 10)
        await settle()

        expect(model.value[0]).toBe('gd')
    })

    it('程序化对齐后的滚动事件不写入模型（忽略窗口内）', async () => {
        const { model, columns } = mountPicker({ initial: ['zj', 'hz'] })
        await settle()

        // 挂载后组件会做一次程序化对齐（scrollTop = 0），此刻派发 scroll 应被忽略
        const column = columns()[0].element
        Object.defineProperty(column, 'scrollTop', { configurable: true, writable: true, value: 36 })
        await columns()[0].trigger('scroll')
        vi.advanceTimersByTime(WHEEL_SETTLE_MS + 10)
        await settle()

        expect(model.value).toEqual(['zj', 'hz'])
    })

    it('禁用与只读时不响应键盘与点击', async () => {
        for (const flag of ['disabled', 'readonly'] as const) {
            const { model, columns, optionsIn } = mountPicker({ initial: ['zj', 'hz'], [flag]: true })
            await settle()

            await columns()[0].trigger('keydown', { key: 'ArrowDown' })
            await optionsIn(0)[2].trigger('click')
            await settle()

            expect(model.value, `${flag} 状态不写回`).toEqual(['zj', 'hz'])
        }
    })
})
