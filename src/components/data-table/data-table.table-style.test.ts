import { mount } from '@vue/test-utils'
import type { DefineComponent } from 'vue'
import { describe, expect, it } from 'vitest'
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

describe('CaomeiDataTable tableStyle', () => {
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

})
