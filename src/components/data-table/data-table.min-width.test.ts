import { mount } from '@vue/test-utils'
import type { DefineComponent } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import type { DataTableColumn, DataTableProps } from './types'
import { CaomeiDataTable } from './index'

interface Row {
    name: string | null
    age: number
}

const DataTable = CaomeiDataTable as unknown as DefineComponent<DataTableProps<Row>>

const baseData: Row[] = [
    { name: 'Ada', age: 36 },
    { name: 'Bob', age: 24 },
]

const baseColumns: DataTableColumn<Row>[] = [
    { key: 'name', header: '姓名' },
    { key: 'age', header: '年龄' },
]

describe('CaomeiDataTable 列 minWidth', () => {
    const minColumns: DataTableColumn<Row>[] = [
        { key: 'name', header: '姓名', minWidth: 140 },
        { key: 'age', header: '年龄', minWidth: '10rem' },
    ]

    it('数字按 px、字符串原样作用于表头与单元格', () => {
        const wrapper = mount(DataTable, { props: { data: baseData, columns: minColumns } })

        const headers = wrapper.findAll('.caomei-data-table__th')
        expect(headers[0].attributes('style')).toContain('min-width: 140px')
        expect(headers[1].attributes('style')).toContain('min-width: 10rem')

        const cells = wrapper.findAll('.caomei-data-table__row')[0].findAll('.caomei-data-table__td')
        expect(cells[0].attributes('style')).toContain('min-width: 140px')
        expect(cells[1].attributes('style')).toContain('min-width: 10rem')
    })

    it('缺省不写内联 min-width', () => {
        const wrapper = mount(DataTable, { props: { data: baseData, columns: baseColumns } })
        expect(wrapper.find('.caomei-data-table__th').attributes('style')).toBeUndefined()
    })

    it('仅 minWidth（无绝对 width）不触发截断，保持换行', () => {
        const wrapper = mount(DataTable, { props: { data: baseData, columns: minColumns } })

        const cells = wrapper.findAll('.caomei-data-table__row')[0].findAll('.caomei-data-table__td')
        expect(cells[0].find('.caomei-data-table__text').classes()).not.toContain(
            'caomei-data-table__text--truncate',
        )
    })

    it('绝对 width + 更大 minWidth 时截断上限取二者较大值', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: [{ key: 'name', header: '姓名', width: '50px', minWidth: 140 }],
            },
        })

        const box = wrapper.find('.caomei-data-table__th .caomei-data-table__text')
        expect(box.attributes('style')).toContain('max(50px, 140px)')
    })

    it('可调整列宽时的 aria-valuenow 与回写宽度不低于列 minWidth', async () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: [{ key: 'name', header: '姓名', width: '50px', minWidth: 120 }],
                resizableColumns: true,
                columnSizing: { name: 50 },
                'onUpdate:columnSizing': vi.fn(),
            },
        })

        const handle = wrapper.get('.caomei-data-table__resizer')
        expect(handle.attributes('aria-valuenow')).toBe('120')
        expect(handle.attributes('aria-valuemin')).toBe('120')

        await handle.trigger('keydown', { key: 'ArrowRight' })
        const emitted = wrapper.emitted('update:columnSizing')?.[0]?.[0] as Record<string, number>
        expect(emitted.name).toBeGreaterThanOrEqual(120)
    })

    it('列未设 minWidth 时保留 headerStyle / bodyStyle 的 minWidth', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: [
                    {
                        key: 'name',
                        header: '姓名',
                        headerStyle: { minWidth: '90px' },
                        bodyStyle: { minWidth: '95px' },
                    },
                ],
            },
        })

        expect(wrapper.find('.caomei-data-table__th').attributes('style')).toContain(
            'min-width: 90px',
        )
        expect(
            wrapper.findAll('.caomei-data-table__row')[0].find('.caomei-data-table__td').attributes('style'),
        ).toContain('min-width: 95px')
    })

    it('冻结列吸边偏移取声明宽度与最小宽度的较大值', () => {
        const wrapper = mount(DataTable, {
            props: {
                data: baseData,
                columns: [
                    { key: 'name', header: '姓名', frozen: 'left', width: '50px', minWidth: 120 },
                    { key: 'age', header: '年龄', frozen: 'left', width: '80px' },
                ],
            },
        })

        const headers = wrapper.findAll('.caomei-data-table__th')
        expect(headers[1].attributes('style')).toContain('left: 120px')
    })
})

