import { mount } from '@vue/test-utils'
import { computed, defineComponent, h, nextTick, type DefineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { expectSettled } from '../../../test/helpers/settle'
import { caomeiLocaleKey } from '../../composables/use-locale'
import { caomeiLocales } from '../../locale'
import type { DataTableCellSlotProps, DataTableColumn, DataTableHeaderSlotProps, DataTableProps } from './types'
import { CaomeiDataTable } from './index'

interface Row {
    name: string | null
    age: number
}

/** VTU 无法从 props 推断泛型组件参数，测试内具体化行类型 */
const DataTable = CaomeiDataTable as unknown as DefineComponent<DataTableProps<Row>>

const baseData: Row[] = [
    { name: 'Ada', age: 36 },
    { name: 'Bob', age: 24 },
]

const baseColumns: DataTableColumn<Row>[] = [
    { key: 'name', header: '姓名' },
    { key: 'age', header: '年龄' },
]

describe('CaomeiDataTable', () => {
    it('按列定义渲染表头与单元格', () => {
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns },
        })

        expect(wrapper.findAll('.caomei-data-table__th').map((cell) => cell.text())).toEqual([
            '姓名',
            '年龄',
        ])
        expect(wrapper.findAll('.caomei-data-table__td').map((cell) => cell.text())).toEqual([
            'Ada',
            '36',
            'Bob',
            '24',
        ])
    })

    it('accessor 函数自定义取值', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: [
                    {
                        key: 'summary',
                        header: '摘要',
                        accessor: (row: Row) => `${row.name} (${row.age})`,
                    },
                ],
            },
        })

        expect(wrapper.get('.caomei-data-table__td').text()).toBe('Ada (36)')
    })

    it('cell 自定义单元格渲染', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: [
                    {
                        key: 'age',
                        header: '年龄',
                        cell: ({ value }) => h('strong', String(value)),
                    },
                ],
            },
        })

        expect(wrapper.findAll('.caomei-data-table__td strong').map((node) => node.text())).toEqual([
            '36',
            '24',
        ])
    })

    it('null 值渲染为空字符串', () => {
        const wrapper = mount(DataTable, {
            props: { data: [{ name: null, age: 1 }], columns: baseColumns },
        })

        expect(wrapper.findAll('.caomei-data-table__td')[0].text()).toBe('')
    })

    it('数据变更后行同步更新', async () => {
        const wrapper = mount(DataTable, {
            props: { data: [baseData[0]], columns: baseColumns },
        })
        expect(wrapper.findAll('.caomei-data-table__row')).toHaveLength(1)

        await wrapper.setProps({ data: baseData })
        await nextTick()

        expect(wrapper.findAll('.caomei-data-table__row')).toHaveLength(2)
    })

    it('rowKey 支持字段名与函数', () => {
        const rowKey = vi.fn((row: Row, index: number) => `${row.name}-${index}`)
        const byField = mount(DataTable, {
            props: { data: baseData, columns: baseColumns, rowKey: 'name' },
        })
        expect(byField.findAll('.caomei-data-table__row')).toHaveLength(2)

        const byFunction = mount(DataTable, {
            props: { data: baseData, columns: baseColumns, rowKey },
        })
        expect(byFunction.findAll('.caomei-data-table__row')).toHaveLength(2)
        expect(rowKey).toHaveBeenCalled()
        expect(rowKey.mock.calls.map((call) => (call[0] as Row).name)).toEqual(['Ada', 'Bob'])
        expect(rowKey.mock.calls.map((call) => call[1])).toEqual([0, 1])
    })

    it('rowKey 字段缺失时回退行索引', () => {
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns, rowKey: 'missing' },
        })

        expect(wrapper.findAll('.caomei-data-table__row')).toHaveLength(2)
    })

    it('空数据渲染默认空态文案', () => {
        const wrapper = mount(DataTable, {
            props: { data: [], columns: baseColumns },
        })

        expect(wrapper.find('.caomei-data-table__row').exists()).toBe(false)
        expect(wrapper.get('.caomei-data-table__empty').text()).toBe('暂无数据')
        expect(wrapper.get('.caomei-data-table__empty').attributes('colspan')).toBe('2')
    })

    it('empty 插槽覆盖空态内容', () => {
        const wrapper = mount(DataTable, {
            props: { data: [], columns: baseColumns },
            slots: { empty: '<span data-test="empty">没有记录</span>' },
        })

        expect(wrapper.get('.caomei-data-table__empty').find('[data-test="empty"]').exists()).toBe(
            true,
        )
    })

    it('caption 渲染为表格标题并作为滚动容器的可访问名', () => {
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns, caption: '用户列表' },
        })

        expect(wrapper.get('caption').text()).toBe('用户列表')

        const root = wrapper.get('.caomei-data-table')
        expect(root.attributes('tabindex')).toBe('0')
        expect(root.attributes('role')).toBe('group')
        expect(root.attributes('aria-label')).toBe('用户列表')
        // 滚动容器自身即 tab 停靠点，内部不再重复声明 tabindex
        expect(root.findAll('[tabindex]')).toHaveLength(0)
    })

    it('tableStyle 作用于内层 table 且可覆盖冻结列自动 min-width', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                tableStyle: { minWidth: '80rem' },
            },
        })

        const table = wrapper.get('table.caomei-data-table__table')
        expect(table.attributes('style')).toContain('min-width: 80rem')

        const frozen = mount(DataTable, {
            props: {
                data: baseData,
                columns: [
                    { key: 'name', header: '姓名', width: '200px', frozen: 'left' },
                    { key: 'age', header: '年龄' },
                ],
                tableStyle: 'min-width: 90rem',
            },
        })
        expect(frozen.get('table.caomei-data-table__table').attributes('style')).toContain('min-width: 90rem')
    })

    it('无 caption 时滚动容器可聚焦但不伪造可访问名', () => {
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns },
        })

        const root = wrapper.get('.caomei-data-table')
        expect(root.attributes('tabindex')).toBe('0')
        expect(root.attributes('role')).toBeUndefined()
        expect(root.attributes('aria-label')).toBeUndefined()
    })

    it('hoverable 与 striped 控制样式类', () => {
        const defaults = mount(DataTable, {
            props: { data: baseData, columns: baseColumns },
        })
        expect(defaults.get('.caomei-data-table').classes()).toContain(
            'caomei-data-table--hoverable',
        )
        expect(defaults.get('.caomei-data-table').classes()).not.toContain(
            'caomei-data-table--striped',
        )

        const striped = mount(DataTable, {
            props: { data: baseData, columns: baseColumns, hoverable: false, striped: true },
        })
        expect(striped.get('.caomei-data-table').classes()).not.toContain(
            'caomei-data-table--hoverable',
        )
        expect(striped.get('.caomei-data-table').classes()).toContain(
            'caomei-data-table--striped',
        )
    })

    it('align 与 width 应用到对应列', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: [
                    { key: 'name', header: '姓名' },
                    { key: 'age', header: '年龄', align: 'right', width: '120px' },
                ],
            },
        })

        const headers = wrapper.findAll('.caomei-data-table__th')
        expect(headers[1].classes()).toContain('caomei-data-table__cell--right')
        expect(headers[1].attributes('style')).toContain('width: 120px')

        const firstRowCells = wrapper.findAll('.caomei-data-table__row')[0].findAll(
            '.caomei-data-table__td',
        )
        expect(firstRowCells[1].classes()).toContain('caomei-data-table__cell--right')
    })

    it('accessor 支持点号嵌套路径', () => {
        interface NestedRow {
            user: { name: string }
        }
        const Nested = CaomeiDataTable as unknown as DefineComponent<DataTableProps<NestedRow>>
        const wrapper = mount(Nested, {
            props: {
                data: [{ user: { name: 'Ada' } }],
                columns: [{ key: 'name', header: '姓名', accessor: 'user.name' }],
            },
        })

        expect(wrapper.get('.caomei-data-table__td').text()).toBe('Ada')
    })

    it('sortable 列渲染排序按钮并在点击时切换顺序（非受控）', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: [...baseData],
                columns: [
                    { key: 'name', header: '姓名' },
                    { key: 'age', header: '年龄', sortable: true },
                ],
            },
        })

        const sortButton = wrapper.findAll('.caomei-data-table__sort')[0]
        expect(sortButton.text()).toContain('年龄')
        expect(wrapper.findAll('.caomei-data-table__th')[1].attributes('aria-sort')).toBe('none')

        await wrapper.findAll('.caomei-data-table__sort')[0].trigger('click')
        // 排序态与行序经表格派生状态跨 tick 生效：条件轮询替代「点击后立即断言」
        await expectSettled(() => {
            expect(wrapper.findAll('.caomei-data-table__th')[1].attributes('aria-sort')).toBe('ascending')
            expect(wrapper.findAll('.caomei-data-table__row')[0].findAll('.caomei-data-table__td')[1].text()).toBe('24')
        })

        await wrapper.findAll('.caomei-data-table__sort')[0].trigger('click')
        await expectSettled(() => {
            expect(wrapper.findAll('.caomei-data-table__th')[1].attributes('aria-sort')).toBe('descending')
            expect(wrapper.findAll('.caomei-data-table__row')[0].findAll('.caomei-data-table__td')[1].text()).toBe('36')
        })
    })

    it('提供 sortField 时进入受控排序并抛出 sort 事件', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: [...baseData],
                columns: [
                    { key: 'name', header: '姓名' },
                    { key: 'age', header: '年龄', sortable: true },
                ],
                sortField: 'age',
                sortOrder: 'asc',
            },
        })

        expect(wrapper.findAll('.caomei-data-table__row')[0].findAll('.caomei-data-table__td')[1].text()).toBe('24')

        await wrapper.findAll('.caomei-data-table__sort')[0].trigger('click')

        expect(wrapper.emitted('sort')?.[0]?.[0]).toEqual({ sortField: 'age', sortOrder: 'desc' })
    })

    it('受控 asc 态下第三次点击回到未排序并抛出空排序', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: [...baseData],
                columns: [
                    { key: 'name', header: '姓名' },
                    { key: 'age', header: '年龄', sortable: true },
                ],
                sortField: 'age',
                sortOrder: 'asc',
            },
        })

        const header = () => wrapper.findAll('.caomei-data-table__th')[1]
        expect(header().attributes('aria-sort')).toBe('ascending')

        await wrapper.findAll('.caomei-data-table__sort')[0].trigger('click')
        expect(wrapper.emitted('sort')?.[0]?.[0]).toEqual({ sortField: 'age', sortOrder: 'desc' })
        expect(header().attributes('aria-sort')).toBe('descending')

        await wrapper.findAll('.caomei-data-table__sort')[0].trigger('click')
        expect(wrapper.emitted('sort')?.[1]?.[0]).toEqual({ sortField: '', sortOrder: '' })
        expect(header().attributes('aria-sort')).toBe('none')
    })

    it('受控回写后显示跟随父级 props', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: [...baseData],
                columns: [
                    { key: 'name', header: '姓名' },
                    { key: 'age', header: '年龄', sortable: true },
                ],
                sortField: 'age',
                sortOrder: 'asc',
            },
        })

        // 连点两次后本地为未排序，父级回写 desc（与初始 props 不同）证明 props 覆盖生效
        await wrapper.findAll('.caomei-data-table__sort')[0].trigger('click')
        await wrapper.findAll('.caomei-data-table__sort')[0].trigger('click')
        expect(wrapper.findAll('.caomei-data-table__th')[1].attributes('aria-sort')).toBe('none')

        await wrapper.setProps({ sortOrder: 'desc' })
        expect(wrapper.findAll('.caomei-data-table__th')[1].attributes('aria-sort')).toBe('descending')
    })

    it('受控 desc 态下点击抛出清空事件（父组件不回写）', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: [...baseData],
                columns: [
                    { key: 'name', header: '姓名' },
                    { key: 'age', header: '年龄', sortable: true },
                ],
                sortField: 'age',
                sortOrder: 'desc',
            },
        })

        await wrapper.findAll('.caomei-data-table__sort')[0].trigger('click')

        expect(wrapper.emitted('sort')?.[0]?.[0]).toEqual({ sortField: '', sortOrder: '' })
    })

    it('columns 支持自定义 sortFn', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: [{ name: '10', age: 0 }, { name: '9', age: 0 }],
                columns: [{ key: 'name', header: '值', sortable: true, sortFn: 'text' }],
            },
        })

        await wrapper.findAll('.caomei-data-table__sort')[0].trigger('click')
        expect(wrapper.emitted('sort')?.[0]?.[0]).toEqual({ sortField: 'name', sortOrder: 'asc' })
        expect(wrapper.findAll('.caomei-data-table__row')[0].text()).toBe('10')
    })

    it('headerClass / bodyClass 与自定义样式应用到列', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: [
                    {
                        key: 'name',
                        header: '姓名',
                        headerClass: 'head-name',
                        bodyClass: 'body-name',
                        headerStyle: { color: 'red' },
                        bodyStyle: { fontWeight: 'bold' },
                    },
                ],
            },
        })

        expect(wrapper.get('.caomei-data-table__th').classes()).toContain('head-name')
        expect(wrapper.get('.caomei-data-table__th').attributes('style')).toContain('color: red')
        expect(wrapper.get('.caomei-data-table__td').classes()).toContain('body-name')
        expect(wrapper.get('.caomei-data-table__td').attributes('style')).toContain('font-weight: bold')
    })

    it('loading 渲染加载行并标注 aria-busy', () => {
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns, loading: true },
        })

        expect(wrapper.get('.caomei-data-table').attributes('aria-busy')).toBe('true')
        expect(wrapper.get('.caomei-data-table__loading').text()).toBe('加载中')
        expect(wrapper.find('.caomei-data-table__row').exists()).toBe(false)
    })

    it('loading 时可自定义文案', () => {
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns, loading: true, loadingText: '加载记录中' },
        })

        expect(wrapper.get('.caomei-data-table__loading').text()).toBe('加载记录中')
    })

    it('空态与加载文案使用注入 locale', () => {
        const provide = { [caomeiLocaleKey]: computed(() => caomeiLocales['en-US']) }

        const empty = mount(DataTable, {
            props: { data: [], columns: baseColumns },
            global: { provide },
        })
        expect(empty.get('.caomei-data-table__empty').text()).toBe('No data')

        const loading = mount(DataTable, {
            props: { data: baseData, columns: baseColumns, loading: true },
            global: { provide },
        })
        expect(loading.get('.caomei-data-table__loading').text()).toBe('Loading')
    })

    it('选择列可访问名使用注入 locale', () => {
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns, selectionMode: 'multiple' },
            global: {
                provide: { [caomeiLocaleKey]: computed(() => caomeiLocales['en-US']) },
            },
        })

        const controls = wrapper.findAll('.caomei-checkbox__control')
        expect(controls[0].attributes('aria-label')).toBe('Select current page')
        expect(controls[1].attributes('aria-label')).toBe('Select row 0')
    })

    it('空态与选择列文案可显式覆盖', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                selectionMode: 'multiple',
                selectAllLabel: '全选自定义',
                selectRowLabel: '选择自定义',
            },
        })

        const controls = wrapper.findAll('.caomei-checkbox__control')
        expect(controls[0].attributes('aria-label')).toBe('全选自定义')
        expect(controls[1].attributes('aria-label')).toBe('选择自定义 0')

        const empty = mount(DataTable, {
            props: { data: [], columns: baseColumns, emptyText: '自定义空态' },
        })
        expect(empty.get('.caomei-data-table__empty').text()).toBe('自定义空态')
    })
})

describe('CaomeiDataTable 列插槽', () => {
    it('#cell-{key} 插槽替代默认取值，未提供插槽的列不受影响', () => {
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns },
            slots: {
                'cell-name': (props: DataTableCellSlotProps<Row>) => [
                    h('em', { class: 'cell-slot' }, String(props.value)),
                ],
            },
        })

        expect(wrapper.findAll('.cell-slot').map((node) => node.text())).toEqual(['Ada', 'Bob'])
        expect(wrapper.findAll('.caomei-data-table__td').map((cell) => cell.text())).toEqual([
            'Ada',
            '36',
            'Bob',
            '24',
        ])
    })

    it('#cell-{key} 插槽优先于列定义的 cell 函数', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: [{ key: 'name', header: '姓名', cell: () => '来自 cell' }],
            },
            slots: {
                'cell-name': () => [h('span', { class: 'cell-slot' }, '来自插槽')],
            },
        })

        expect(wrapper.get('.cell-slot').text()).toBe('来自插槽')
        expect(wrapper.text()).not.toContain('来自 cell')
    })

    it('#cell-{key} 插槽作用域包含 row / value / index / column', () => {
        const scopes: DataTableCellSlotProps<Row>[] = []
        mount(DataTable, {
            props: { data: baseData, columns: baseColumns },
            slots: {
                'cell-age': (props: DataTableCellSlotProps<Row>) => {
                    scopes.push(props)
                    return [h('span', String(props.value))]
                },
            },
        })

        expect(scopes).toHaveLength(2)
        expect(scopes[0].row).toEqual(baseData[0])
        expect(scopes[0].value).toBe(36)
        expect(scopes[0].index).toBe(0)
        expect(scopes[0].column.key).toBe('age')
        expect(scopes[1].index).toBe(1)
    })

    it('未提供插槽时回退 cell 函数与默认取值', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: [
                    { key: 'name', header: '姓名', cell: ({ row }) => `cb:${row.name}` },
                    { key: 'age', header: '年龄' },
                ],
            },
        })

        expect(wrapper.findAll('.caomei-data-table__td').map((cell) => cell.text())).toEqual([
            'cb:Ada',
            '36',
            'cb:Bob',
            '24',
        ])
    })

    it('#header-{key} 插槽渲染表头，作用域含列定义', () => {
        const scopes: DataTableHeaderSlotProps<Row>[] = []
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns },
            slots: {
                'header-name': (props: DataTableHeaderSlotProps<Row>) => {
                    scopes.push(props)
                    return [h('span', { class: 'header-slot' }, '自定义表头')]
                },
            },
        })

        expect(wrapper.get('.header-slot').text()).toBe('自定义表头')
        expect(scopes[0].column.key).toBe('name')
        expect(wrapper.findAll('.caomei-data-table__th').map((cell) => cell.text())).toEqual([
            '自定义表头',
            '年龄',
        ])
    })

    it('#header-{key} 插槽在可排序列中保留排序按钮', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: [{ key: 'name', header: '姓名', sortable: true }],
            },
            slots: {
                'header-name': () => [h('span', { class: 'header-slot' }, '自定义表头')],
            },
        })

        const sortButton = wrapper.get('.caomei-data-table__sort')
        expect(sortButton.find('.header-slot').exists()).toBe(true)
        expect(wrapper.get('th.caomei-data-table__th').attributes('aria-sort')).toBe('none')
    })

    it('父组件增删插槽后渲染结果同步更新', async () => {
        const Host = defineComponent({
            props: { withSlot: { type: Boolean, default: false } },
            setup(hostProps) {
                return () =>
                    h(DataTable, { data: baseData, columns: baseColumns }, hostProps.withSlot
                        ? { 'cell-name': () => [h('span', { class: 'cell-slot' }, '来自插槽')] }
                        : {})
            },
        })

        const wrapper = mount(Host)
        expect(wrapper.find('.cell-slot').exists()).toBe(false)
        expect(wrapper.get('.caomei-data-table__td').text()).toBe('Ada')

        await wrapper.setProps({ withSlot: true })
        expect(wrapper.find('.cell-slot').exists()).toBe(true)

        await wrapper.setProps({ withSlot: false })
        expect(wrapper.find('.cell-slot').exists()).toBe(false)
        expect(wrapper.get('.caomei-data-table__td').text()).toBe('Ada')
    })

    it('默认单元格包一层逐格提示接线', () => {
        const wrapper = mount(DataTable, { props: { data: baseData, columns: baseColumns } })

        const cell = wrapper.get('.caomei-data-table__td')
        expect(cell.find('.caomei-tooltip-text').exists()).toBe(true)
        expect(cell.text()).toBe('Ada')
    })

    it('cellTooltips=false 时单元格不再挂提示接线，截断配方保留', () => {
        const columns: DataTableColumn<Row>[] = [{ key: 'name', header: '姓名', width: '80px' }]
        const wrapper = mount(DataTable, { props: { data: baseData, columns, cellTooltips: false } })

        const cell = wrapper.get('.caomei-data-table__td')
        expect(cell.find('.caomei-tooltip-text').exists()).toBe(false)
        expect(cell.text()).toBe('Ada')
        // 绝对列宽下的单行省略仍由列宽口径决定；可测量盒类保证截断配方在非 inline 元素上生效
        expect(cell.get('span').classes()).toEqual(expect.arrayContaining([
            'caomei-data-table__text--truncate',
            'caomei-data-table__cell-box',
        ]))
        // 表头提示不受开关影响
        expect(wrapper.get('.caomei-data-table__th').find('.caomei-tooltip-text').exists()).toBe(true)
    })

    it('cellTooltips=false 不影响 cell 自定义渲染', () => {
        const columns: DataTableColumn<Row>[] = [
            { key: 'name', header: '姓名', cell: () => h('span', { class: 'custom-cell' }, '自定义') },
        ]
        const wrapper = mount(DataTable, { props: { data: baseData, columns, cellTooltips: false } })

        expect(wrapper.find('.custom-cell').exists()).toBe(true)
        expect(wrapper.get('.custom-cell').text()).toBe('自定义')
    })

    it('columnVisibility 受控隐藏列，摘除后恢复', async () => {
        const columns: DataTableColumn<Row>[] = [
            { key: 'name', header: '姓名' },
            { key: 'age', header: '年龄' },
        ]
        const wrapper = mount(DataTable, { props: { data: baseData, columns, columnVisibility: { age: false } } })

        const headers = () => wrapper.findAll('.caomei-data-table__th').map((th) => th.text())
        expect(headers()).toEqual(['姓名'])

        await wrapper.setProps({ columnVisibility: undefined })
        expect(headers()).toEqual(['姓名', '年龄'])
    })

    it('隐藏列在表体与空态 colspan 中同步消失', async () => {
        const columns: DataTableColumn<Row>[] = [
            { key: 'name', header: '姓名' },
            { key: 'age', header: '年龄' },
        ]
        const wrapper = mount(DataTable, { props: { data: baseData, columns, columnVisibility: { age: false } } })

        expect(wrapper.findAll('.caomei-data-table__th')).toHaveLength(1)
        // 两行数据 × 一列可见
        expect(wrapper.findAll('tbody .caomei-data-table__td')).toHaveLength(2)
        expect(wrapper.text()).not.toContain('36')

        await wrapper.setProps({ data: [] })
        expect(wrapper.get('.caomei-data-table__empty').attributes('colspan')).toBe('1')
    })

    it('展开列不可隐藏（含冻结场景）', () => {
        const columns: DataTableColumn<Row>[] = [
            { key: 'expand', expander: true, frozen: 'left' },
            { key: 'name', header: '姓名' },
        ]
        const wrapper = mount(DataTable, { props: { data: baseData, columns, columnVisibility: { expand: false } } })

        expect(wrapper.findAll('.caomei-data-table__th')).toHaveLength(2)
        expect(wrapper.find('.caomei-data-table__row-expander').exists()).toBe(true)
        // 冻结列仍在，则其表头同样带冻结类（未被隐藏判定漏算）
        expect(wrapper.findAll('.caomei-data-table__th.caomei-data-table__cell--pinned-start')).toHaveLength(1)
    })

    it('columnOrder 受控排序，未列出的列排在末尾', () => {
        const columns: DataTableColumn<Row>[] = [
            { key: 'name', header: '姓名' },
            { key: 'age', header: '年龄' },
        ]
        const wrapper = mount(DataTable, { props: { data: baseData, columns, columnOrder: ['age'] } })

        const headers = wrapper.findAll('.caomei-data-table__th').map((th) => th.text())
        expect(headers).toEqual(['年龄', '姓名'])
    })

    it('未知列 key 开发期告警且不改变渲染', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const columns: DataTableColumn<Row>[] = [
            { key: 'name', header: '姓名' },
            { key: 'age', header: '年龄' },
        ]
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns, columnVisibility: { missing: false }, columnOrder: ['missing', 'name', 'name'] },
        })

        expect(wrapper.findAll('.caomei-data-table__th').map((th) => th.text())).toEqual(['姓名', '年龄'])
        const messages = warn.mock.calls.map((call) => String(call[0]))
        expect(messages.some((message) => message.includes('columnVisibility') && message.includes('missing'))).toBe(true)
        expect(messages.some((message) => message.includes('columnOrder') && message.includes('missing'))).toBe(true)
        expect(messages.some((message) => message.includes('重复'))).toBe(true)
        warn.mockRestore()
    })

    it('columnSizing 受控覆盖列定义宽度，非法值回退', async () => {
        const columns: DataTableColumn<Row>[] = [
            { key: 'name', header: '姓名', width: '120px' },
            { key: 'age', header: '年龄', width: '60px' },
        ]
        const wrapper = mount(DataTable, { props: { data: baseData, columns, columnSizing: { name: 240, age: 0 } } })

        const headers = wrapper.findAll('.caomei-data-table__th')
        expect(headers[0].attributes('style')).toContain('width: 240px')
        // 0 非正数：回退到列定义的 60px
        expect(headers[1].attributes('style')).toContain('width: 60px')

        await wrapper.setProps({ columnSizing: undefined })
        expect(wrapper.findAll('.caomei-data-table__th')[0].attributes('style')).toContain('width: 120px')
    })

    it('columnSizing 未知列 key 开发期告警且不改变渲染', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
        const columns: DataTableColumn<Row>[] = [{ key: 'name', header: '姓名' }]
        const wrapper = mount(DataTable, { props: { data: baseData, columns, columnSizing: { missing: 200 } } })

        expect(wrapper.get('.caomei-data-table__th').text()).toBe('姓名')
        expect(warn.mock.calls.map((call) => String(call[0])).some((message) => message.includes('columnSizing'))).toBe(true)
        warn.mockRestore()
    })
})

describe('CaomeiDataTable 表头 / 表尾插槽', () => {
    it('未提供插槽时不渲染容器，DOM 与现状一致', () => {
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns },
        })

        expect(wrapper.find('.caomei-data-table__header').exists()).toBe(false)
        expect(wrapper.find('.caomei-data-table__footer').exists()).toBe(false)
        expect(wrapper.find('.caomei-data-table').element.firstElementChild?.className).toContain(
            'caomei-data-table__table',
        )
    })

    it('分页器存在时表尾位于表格与分页器之间', () => {
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns, paginator: true, rows: 1 },
            slots: { footer: '<span>汇总</span>' },
        })

        const children = [...wrapper.find('.caomei-data-table').element.children].map(
            (node) => (node as HTMLElement).className,
        )
        expect(children[0]).toContain('caomei-data-table__table')
        expect(children[1]).toContain('caomei-data-table__footer')
        expect(children[2]).toContain('caomei-data-table__pagination')
    })

    it('提供插槽时分别渲染在表格上方与下方', () => {
        const wrapper = mount(DataTable, {
            props: { data: baseData, columns: baseColumns },
            slots: {
                header: '<span class="probe-header">工具栏</span>',
                footer: '<span class="probe-footer">汇总</span>',
            },
        })

        const children = [...wrapper.find('.caomei-data-table').element.children].map(
            (node) => (node as HTMLElement).className,
        )
        expect(children[0]).toContain('caomei-data-table__header')
        expect(children[1]).toContain('caomei-data-table__table')
        expect(children[2]).toContain('caomei-data-table__footer')
        expect(wrapper.find('.probe-header').text()).toBe('工具栏')
        expect(wrapper.find('.probe-footer').text()).toBe('汇总')
    })
})

describe('CaomeiDataTable 选择列宽度', () => {
    it('数字按 px 下发 CSS 变量', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                selectionMode: 'multiple',
                selectionColumnWidth: 64,
            },
        })

        const style = wrapper.find('.caomei-data-table').attributes('style') ?? ''
        expect(style).toContain('--caomei-data-table-selection-column-width: 64px')
    })

    it('与 scrollable / scrollHeight 的内联样式合并', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                selectionMode: 'multiple',
                selectionColumnWidth: 48,
                scrollable: true,
                scrollHeight: 200,
            },
        })

        const style = wrapper.find('.caomei-data-table').attributes('style') ?? ''
        expect(style).toContain('--caomei-data-table-selection-column-width: 48px')
        expect(style).toContain('max-height: 200px')
    })

    it('字符串原样下发，缺省不写内联变量', () => {
        const custom = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                selectionMode: 'multiple',
                selectionColumnWidth: '3rem',
            },
        })
        expect(custom.find('.caomei-data-table').attributes('style')).toContain(
            '--caomei-data-table-selection-column-width: 3rem',
        )

        const fallback = mount(DataTable, {
            props: { data: baseData, columns: baseColumns, selectionMode: 'multiple' },
        })
        expect(fallback.find('.caomei-data-table').attributes('style')).toBeUndefined()
    })
})

describe('CaomeiDataTable 列宽拖拽手柄', () => {
    it('默认不渲染手柄', () => {
        const wrapper = mount(DataTable, { props: { data: baseData, columns: baseColumns } })
        expect(wrapper.find('.caomei-data-table__resizer').exists()).toBe(false)
    })

    it('开启后渲染可聚焦手柄，方向键按步进回写受控列宽', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                columnSizing: { name: 160 },
                resizableColumns: true,
                'onUpdate:columnSizing': vi.fn(),
            },
        })

        const handle = wrapper.find('.caomei-data-table__resizer')
        expect(handle.exists()).toBe(true)
        expect(handle.attributes('role')).toBe('separator')
        expect(handle.attributes('aria-valuenow')).toBe('160')

        await handle.trigger('keydown', { key: 'ArrowRight' })
        expect(wrapper.emitted('update:columnSizing')?.[0]).toEqual([{ name: 168 }])
    })

    it('行展开列不渲染手柄（选择列同样不渲染）', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                expandedRows: [],
                resizableColumns: true,
            },
        })
        // 展开列由组件自动插入，表头始终留空、不承载手柄；数据列各一个
        expect(wrapper.findAll('.caomei-data-table__resizer')).toHaveLength(baseColumns.length)
    })

    it('双击复位从列宽中移除该列', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                columnSizing: { name: 160, age: 90 },
                resizableColumns: true,
                'onUpdate:columnSizing': vi.fn(),
            },
        })

        await wrapper.find('.caomei-data-table__resizer').trigger('dblclick')
        expect(wrapper.emitted('update:columnSizing')?.[0]).toEqual([{ age: 90 }])
    })

    it('columnResizeStep / columnResizeMinWidth 可配置并夹取最小宽度', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                columnSizing: { name: 100 },
                resizableColumns: true,
                columnResizeStep: 20,
                columnResizeMinWidth: 110,
                'onUpdate:columnSizing': vi.fn(),
            },
        })

        const handle = wrapper.find('.caomei-data-table__resizer')
        expect(handle.attributes('aria-valuemin')).toBe('110')
        // 声明宽度 100 低于最小列宽：ARIA 当前值按最小列宽夹取，保持 valuemin ≤ valuenow 的合法区间
        expect(handle.attributes('aria-valuenow')).toBe('110')

        await handle.trigger('keydown', { key: 'ArrowRight' })
        expect(wrapper.emitted('update:columnSizing')?.[0]).toEqual([{ name: 120 }])

        // 100 → 按 20 递减会落到 80，被最小列宽 110 夹取
        await handle.trigger('keydown', { key: 'ArrowLeft' })
        expect(wrapper.emitted('update:columnSizing')?.[1]).toEqual([{ name: 110 }])
    })

    it('未受控时已在下限的递减不触发结束事件', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                resizableColumns: true,
                columnResizeMinWidth: 150,
            },
        })

        const handle = wrapper.find('.caomei-data-table__resizer')
        // 无像素宽度的列按 150 估算，起点即等于最小列宽
        await handle.trigger('keydown', { key: 'ArrowLeft' })
        expect(wrapper.emitted('columnResizeEnd')).toBeUndefined()

        await handle.trigger('keydown', { key: 'ArrowRight' })
        expect(wrapper.emitted('columnResizeEnd')?.[0]).toEqual([{ key: 'name', width: 158 }])
    })

    it('非法的最小列宽 / 步进回退默认值 48 / 8', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                columnSizing: { name: 160 },
                resizableColumns: true,
                columnResizeStep: 0,
                columnResizeMinWidth: -10,
                'onUpdate:columnSizing': vi.fn(),
            },
        })

        const handle = wrapper.find('.caomei-data-table__resizer')
        expect(handle.attributes('aria-valuemin')).toBe('48')

        await handle.trigger('keydown', { key: 'ArrowRight' })
        expect(wrapper.emitted('update:columnSizing')?.[0]).toEqual([{ name: 168 }])
    })

    it('columnResizeEnd 在键盘调整、复位与拖拽结束时触发', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                columnSizing: { name: 160 },
                resizableColumns: true,
                'onUpdate:columnSizing': vi.fn(),
            },
        })

        const handle = wrapper.find('.caomei-data-table__resizer')

        await handle.trigger('keydown', { key: 'ArrowRight' })
        expect(wrapper.emitted('columnResizeEnd')?.[0]).toEqual([{ key: 'name', width: 168 }])

        // 单击手柄（无位移）不触发结束事件
        await handle.trigger('pointerdown', { button: 0, clientX: 100 })
        window.dispatchEvent(new MouseEvent('pointerup', { clientX: 100 }))
        expect(wrapper.emitted('columnResizeEnd')).toHaveLength(1)

        // 指针拖拽：+40px 后松开
        await handle.trigger('pointerdown', { button: 0, clientX: 100 })
        window.dispatchEvent(new MouseEvent('pointermove', { clientX: 140 }))
        window.dispatchEvent(new MouseEvent('pointerup', { clientX: 140 }))
        expect(wrapper.emitted('columnResizeEnd')?.[1]).toEqual([{ key: 'name', width: 200 }])

        // 双击复位：列定义未声明像素宽度，回退到估算值 150
        await handle.trigger('dblclick')
        expect(wrapper.emitted('columnResizeEnd')?.[2]).toEqual([{ key: 'name', width: 150 }])
    })

    it('复位后宽度未变化时不触发结束事件', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: baseColumns,
                // 覆盖值与列定义估算宽度一致（150），复位不改变宽度
                columnSizing: { name: 150 },
                resizableColumns: true,
                'onUpdate:columnSizing': vi.fn(),
            },
        })

        await wrapper.find('.caomei-data-table__resizer').trigger('dblclick')
        expect(wrapper.emitted('update:columnSizing')?.[0]).toEqual([{}])
        expect(wrapper.emitted('columnResizeEnd')).toBeUndefined()
    })
})
